import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { after, beforeEach, describe, it } from 'node:test';
import { eq, sql } from 'drizzle-orm';
import { getPublicSupabaseConfig, validateEnvironment } from '../src/config/env.ts';
import {
  closeDb,
  executeRawSql,
  getDb,
  resolvePostgresSslConfig,
  sanitizePostgresConnectionString,
  verifyDatabaseConnection
} from '../src/db/index.ts';
import { getMigrationStatus, rollbackLastMigration, runMigrationsUp } from '../src/db/migrate.ts';
import {
  adminPermissions,
  adminProfiles,
  adminRolePermissions,
  adminRoles,
  backups,
  blogPostTranslations,
  blogPosts,
  leads,
  mediaAssets,
  pricingConfigs,
  projectCategories,
  projectMedia,
  projectTranslations,
  projects,
  seoMetadata,
  services,
  siteSettings,
  teamMembers,
  testimonials
} from '../src/db/schema.ts';
import { runSeed } from '../src/db/seed.ts';
import { DatabaseMediaStorageProvider } from '../src/storage/database-provider.ts';
import { resolveMediaStorageProvider } from '../src/storage/index.ts';

async function countRows(table: any) {
  const db = await getDb();
  const rows = await db.select({ cnt: sql<number>`count(*)::int` }).from(table);
  return Number(rows[0]?.cnt || 0);
}

describe('Supabase Backend, Schema, Reversible Migrations, Strict RLS, TLS & Media Storage', () => {
  beforeEach(async () => {
    await closeDb();
    process.env['PGLITE_DATA_DIR'] = 'memory://';
    delete process.env['SUPABASE_DB_URL'];
    delete process.env['SUPABASE_URL'];
    delete process.env['SUPABASE_ANON_KEY'];
    delete process.env['SUPABASE_SERVICE_ROLE_KEY'];
    delete process.env['SUPABASE_DB_CA_CERT'];
    delete process.env['SUPABASE_DB_CA_PATH'];
    delete process.env['PGSSLMODE'];
    delete process.env['DATABASE_URL'];
    delete process.env['POSTGRES_URL'];
    delete process.env['POSTGRES_PRISMA_URL'];
    delete process.env['VERCEL'];
    delete process.env['VERCEL_ENV'];
    delete process.env['VERCEL_REGION'];
    delete process.env['SESSION_SECRET'];
  });

  after(async () => {
    await closeDb();
  });

  it('applies schema + strict RLS migrations with zero permissive USING(true) policies and rolls back cleanly', async () => {
    const up1 = await runMigrationsUp();
    assert.deepEqual(up1.applied, ['0000_initial.sql', '0001_supabase_rls.sql', '0002_admin_invitations.sql']);
    assert.deepEqual(up1.skipped, []);

    const statusUp = await getMigrationStatus();
    assert.equal(statusUp.length, 3);
    assert.equal(statusUp.every((m) => m.applied), true);

    const connAfterUp = await verifyDatabaseConnection();
    assert.equal(connAfterUp.ok, true);
    assert.match(connAfterUp.version, /PostgreSQL/i);
    assert.equal(connAfterUp.tableCount, 25); // 24 normalized domain tables + _novaweb_migrations

    // Confirm RLS is enabled across ALL 25 tables (24 domain + _novaweb_migrations)
    const rlsRes = await executeRawSql(
      `SELECT count(*)::int AS cnt FROM pg_class c
       JOIN pg_namespace n ON n.oid = c.relnamespace
       WHERE n.nspname = 'public' AND c.relkind = 'r' AND c.relrowsecurity = true`
    );
    assert.equal(Number((rlsRes.rows[0] as { cnt: number }).cnt), 25);

    // Confirm zero unrestricted USING (true) or WITH CHECK (true) policies exist
    const permissiveRes = await executeRawSql(
      `SELECT tablename, policyname, qual, with_check
       FROM pg_policies
       WHERE schemaname = 'public'
         AND (btrim(coalesce(qual, '')) = 'true' OR btrim(coalesce(with_check, '')) = 'true')`
    );
    assert.equal(permissiveRes.rows.length, 0);

    // Roll back in reverse order: 0002 -> 0001 -> 0000
    const downInvitations = await rollbackLastMigration();
    assert.equal(downInvitations.rolledBack, '0002_admin_invitations.sql');

    const downRls = await rollbackLastMigration();
    assert.equal(downRls.rolledBack, '0001_supabase_rls.sql');

    const downInitial = await rollbackLastMigration();
    assert.equal(downInitial.rolledBack, '0000_initial.sql');

    const connAfterDown = await verifyDatabaseConnection();
    assert.equal(connAfterDown.tableCount, 1);

    // Re-apply all three migrations cleanly
    const up2 = await runMigrationsUp();
    assert.deepEqual(up2.applied, ['0000_initial.sql', '0001_supabase_rls.sql', '0002_admin_invitations.sql']);
    assert.equal((await verifyDatabaseConnection()).tableCount, 25);
  });

  it('enforces UUID primary keys, foreign key integrity, and database CHECK constraints', async () => {
    const db = await getDb();
    await runSeed();

    const [proj] = await db.select().from(projects).limit(1);
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    assert.match(proj.id, uuidRegex);
    assert.match(proj.categoryId, uuidRegex);

    // Foreign key violation: non-existent category_id must reject
    await assert.rejects(() =>
      db.insert(projects).values({
        slug: 'bad-fk-project',
        categoryId: '00000000-0000-0000-0000-000000000999',
        clientName: 'Bad FK Client',
        status: 'draft'
      })
    );

    // CHECK constraint violation: invalid project status must reject
    await assert.rejects(() =>
      db.insert(projects).values({
        slug: 'bad-status-project',
        categoryId: proj.categoryId,
        clientName: 'Bad Status Client',
        status: 'invalid_status'
      })
    );

    // CHECK constraint violation: invalid language code must reject
    await assert.rejects(() =>
      db.insert(projectTranslations).values({
        projectId: proj.id,
        lang: 'es',
        title: 'Invalid Language'
      })
    );

    // CHECK constraint violation: invalid testimonial rating must reject
    await assert.rejects(() =>
      db.insert(testimonials).values({
        slug: 'bad-rating',
        clientName: 'Bad Rating Client',
        tagTranslations: { en: 'Tag' },
        quoteTranslations: { en: 'Quote' },
        roleTranslations: { en: 'Role' },
        rating: 9
      })
    );

    // CHECK constraint violation: invalid lead status must reject
    await assert.rejects(() =>
      db.insert(leads).values({
        id: 'nw_bad_status',
        name: 'Test User',
        email: 'test@example.com',
        status: 'not_a_real_status'
      })
    );
  });

  it('seeds RBAC roles/permissions and website content idempotently without overwriting existing rows or creating admin accounts', async () => {
    const first = await runSeed();
    assert.equal(first.adminRoles, 4);
    assert.equal(first.adminPermissions, 13);
    assert.equal(first.projectCategories, 2);
    assert.equal(first.projects, 4);
    assert.equal(first.projectTranslations, 12);
    assert.equal(first.projectMedia, 4);
    assert.equal(first.blogPosts, 8);
    assert.equal(first.blogPostTranslations, 24);
    assert.equal(first.services, 6);
    assert.equal(first.testimonials, 3);
    assert.equal(first.teamMembers, 2);

    const db = await getDb();
    // Mutate an existing row to verify second run NEVER overwrites existing DB records
    await db
      .update(projects)
      .set({ clientName: 'Preserved Custom Client Name' })
      .where(eq(projects.slug, 'nilvia'));

    const second = await runSeed();
    assert.equal(second.projects, 0);
    assert.equal(second.blogPosts, 0);
    assert.equal(second.services, 0);

    const [nilviaAfter] = await db
      .select({ clientName: projects.clientName })
      .from(projects)
      .where(eq(projects.slug, 'nilvia'));
    assert.equal(nilviaAfter.clientName, 'Preserved Custom Client Name');

    assert.equal(await countRows(adminRoles), 4);
    assert.equal(await countRows(adminPermissions), 13);
    assert.equal(await countRows(adminRolePermissions), 34);
    assert.equal(await countRows(adminProfiles), 0); // Linked strictly to Supabase Auth UUIDs — never hardcoded
    assert.equal(await countRows(projectCategories), 2);
    assert.equal(await countRows(projects), 4);
    assert.equal(await countRows(projectTranslations), 12);
    assert.equal(await countRows(projectMedia), 4);
    assert.equal(await countRows(blogPosts), 8);
    assert.equal(await countRows(blogPostTranslations), 24);
    assert.equal(await countRows(services), 6);
    assert.equal(await countRows(testimonials), 3);
    assert.equal(await countRows(teamMembers), 2);
    assert.equal(await countRows(pricingConfigs), 1);
    assert.equal(await countRows(seoMetadata), 6);
    assert.equal(await countRows(siteSettings), 3);
    assert.equal(await countRows(backups), 1);

    const rawInq = JSON.parse(await fs.readFile(path.resolve('data/inquiries.json'), 'utf8')) as unknown[];
    assert.equal(await countRows(leads), Array.isArray(rawInq) ? rawInq.length : 0);
  });

  it('enforces real PostgreSQL RLS policies across anon, sales, editor, and super_admin roles', async () => {
    await runSeed();
    const db = await getDb();

    const [cat] = await db.select().from(projectCategories).limit(1);
    await db.insert(projects).values({
      slug: 'secret-draft-project',
      categoryId: cat.id,
      clientName: 'Hidden Draft Client',
      status: 'draft',
      featured: false,
      sortOrder: 99
    });

    await db.insert(mediaAssets).values([
      {
        filenameOriginal: 'public-hero.png',
        storageProvider: 'database',
        storageBucket: 'novaweb-media',
        storageKey: 'public/hero.png',
        publicUrl: '/media/public/hero.png',
        mimeType: 'image/png',
        byteSize: 12,
        sha256: 'a'.repeat(64),
        isPublic: true
      },
      {
        filenameOriginal: 'private-contract.png',
        storageProvider: 'database',
        storageBucket: 'novaweb-media',
        storageKey: 'private/contract.png',
        publicUrl: '/media/private/contract.png',
        mimeType: 'image/png',
        byteSize: 12,
        sha256: 'b'.repeat(64),
        isPublic: false
      }
    ]);

    const salesUid = '11111111-1111-4111-8111-111111111111';
    const editorUid = '22222222-2222-4222-8222-222222222222';
    const superUid = '33333333-3333-4333-8333-333333333333';

    const roles = await db.select().from(adminRoles);
    const roleMap = new Map(roles.map((r) => [r.slug, r.id]));

    const assertSqlRejectedInTx = async (fn: () => Promise<unknown>) => {
      await executeRawSql('SAVEPOINT sp_reject_check');
      try {
        await assert.rejects(fn);
      } finally {
        await executeRawSql('ROLLBACK TO SAVEPOINT sp_reject_check');
        await executeRawSql('RELEASE SAVEPOINT sp_reject_check');
      }
    };

    await executeRawSql('BEGIN');
    try {
      await executeRawSql(
        `INSERT INTO "public"."admin_profiles" ("auth_user_id", "email", "display_name", "role_id", "is_active")
         VALUES ($1, 'sales@test.local', 'Sales Role', $2, true),
                ($3, 'editor@test.local', 'Editor Role', $4, true),
                ($5, 'super@test.local', 'Super Role', $6, true)`,
        [salesUid, roleMap.get('sales'), editorUid, roleMap.get('editor'), superUid, roleMap.get('super_admin')]
      );

      // 1. ANON ROLE: published only, zero private tables, validated lead inserts only
      await executeRawSql('SAVEPOINT sp_anon');
      await executeRawSql('SET LOCAL ROLE anon');

      const anonProjects = await executeRawSql('SELECT slug FROM "public"."projects"');
      assert.equal(anonProjects.rows.length, 4); // Excludes secret-draft-project

      const anonSettings = await executeRawSql('SELECT key FROM "public"."site_settings"');
      assert.equal(anonSettings.rows.length, 2); // Excludes private analytics_config

      const anonMedia = await executeRawSql('SELECT storage_key FROM "public"."media_assets"');
      assert.equal(anonMedia.rows.length, 1);
      assert.equal((anonMedia.rows[0] as { storage_key: string }).storage_key, 'public/hero.png');

      await assertSqlRejectedInTx(() => executeRawSql('SELECT * FROM "public"."leads"'));
      await assertSqlRejectedInTx(() => executeRawSql('SELECT * FROM "public"."admin_profiles"'));
      await assertSqlRejectedInTx(() => executeRawSql('SELECT * FROM "public"."backups"'));

      // Anonymous lead insert tampering with CRM status='won' must fail RLS
      await assertSqlRejectedInTx(() =>
        executeRawSql(
          `INSERT INTO "public"."leads" ("id", "name", "email", "status", "priority")
           VALUES ('nw_tampered', 'Attacker', 'a@example.com', 'won', 'normal')`
        )
      );

      // Clean public lead insert with status='new' succeeds
      await executeRawSql(
        `INSERT INTO "public"."leads" ("id", "name", "email", "status", "priority")
         VALUES ('nw_public_ok', 'Legit Prospect', 'prospect@example.com', 'new', 'normal')`
      );
      await executeRawSql('ROLLBACK TO SAVEPOINT sp_anon');

      // Re-insert valid lead as owner so authenticated tests can inspect it
      await executeRawSql(
        `INSERT INTO "public"."leads" ("id", "name", "email", "status", "priority")
         VALUES ('nw_public_ok', 'Legit Prospect', 'prospect@example.com', 'new', 'normal')`
      );

      // 2. SALES ROLE: can read leads & add lead_notes, cannot mutate projects or read backups
      await executeRawSql('SAVEPOINT sp_sales');
      await executeRawSql('SET LOCAL ROLE authenticated');
      await executeRawSql(`SELECT set_config('request.jwt.claim.sub', $1, true)`, [salesUid]);

      const salesLeads = await executeRawSql('SELECT id FROM "public"."leads"');
      assert.equal(salesLeads.rows.length, 1);

      await executeRawSql(
        `INSERT INTO "public"."lead_notes" ("lead_id", "note") VALUES ('nw_public_ok', 'Called client')`
      );

      const salesBackups = await executeRawSql('SELECT id FROM "public"."backups"');
      assert.equal(salesBackups.rows.length, 0);

      await assertSqlRejectedInTx(() =>
        executeRawSql(
          `INSERT INTO "public"."projects" ("slug", "category_id", "client_name", "status")
           VALUES ('sales-forbidden', $1, 'Forbidden', 'draft')`,
          [cat.id]
        )
      );
      await executeRawSql('ROLLBACK TO SAVEPOINT sp_sales');

      // 3. EDITOR ROLE: can update projects, cannot read leads or backups
      await executeRawSql('SAVEPOINT sp_editor');
      await executeRawSql('SET LOCAL ROLE authenticated');
      await executeRawSql(`SELECT set_config('request.jwt.claim.sub', $1, true)`, [editorUid]);

      const editorLeads = await executeRawSql('SELECT id FROM "public"."leads"');
      assert.equal(editorLeads.rows.length, 0);

      const editorProjects = await executeRawSql('SELECT slug FROM "public"."projects"');
      assert.equal(editorProjects.rows.length, 5); // Includes draft project for editorial team

      await executeRawSql(
        `UPDATE "public"."projects" SET "featured" = true WHERE "slug" = 'secret-draft-project'`
      );
      await executeRawSql('ROLLBACK TO SAVEPOINT sp_editor');

      // 4. SUPER_ADMIN ROLE: can read backups and admin_profiles
      await executeRawSql('SAVEPOINT sp_super');
      await executeRawSql('SET LOCAL ROLE authenticated');
      await executeRawSql(`SELECT set_config('request.jwt.claim.sub', $1, true)`, [superUid]);

      const superBackups = await executeRawSql('SELECT id FROM "public"."backups"');
      assert.equal(superBackups.rows.length, 1);

      const superProfiles = await executeRawSql('SELECT id FROM "public"."admin_profiles"');
      assert.equal(superProfiles.rows.length, 3);
      await executeRawSql('ROLLBACK TO SAVEPOINT sp_super');
    } finally {
      await executeRawSql('ROLLBACK');
    }

    assert.equal(await countRows(adminProfiles), 0);
  });

  it('enforces strict verify-full PostgreSQL TLS and rejects insecure TLS downgrades on remote hosts', () => {
    const supabaseConn =
      'postgresql://postgres:secret@db.example.supabase.co:5432/postgres?sslmode=no-verify';

    // URL query sanitization strips weak sslmode parameters so pg cannot downgrade TLS
    const sanitized = sanitizePostgresConnectionString(supabaseConn);
    assert.equal(sanitized.includes('sslmode='), false);

    // URL with sslmode=no-verify or PGSSLMODE=no-verify on remote host must throw immediately
    assert.throws(() => resolvePostgresSslConfig(supabaseConn), /Insecure PostgreSQL TLS mode/);

    const cleanSupabaseConn = 'postgresql://postgres:secret@db.example.supabase.co:5432/postgres';
    const defaultTls = resolvePostgresSslConfig(cleanSupabaseConn);
    assert.equal(typeof defaultTls.ssl, 'object');
    assert.equal((defaultTls.ssl as { rejectUnauthorized: boolean }).rejectUnauthorized, true);
    assert.equal(
      typeof (defaultTls.ssl as { checkServerIdentity?: unknown }).checkServerIdentity,
      'function'
    );
    assert.equal(defaultTls.tlsMode, 'verify-full');
    assert.equal(defaultTls.rootCaLoaded, true);
    assert.match(String((defaultTls.ssl as { ca?: string }).ca || ''), /BEGIN CERTIFICATE/);

    // SUPABASE_DB_CA_CERT env override switches to embedded CA with verify-full
    const dummyPem = '-----BEGIN CERTIFICATE-----\nMIIB\n-----END CERTIFICATE-----';
    process.env['SUPABASE_DB_CA_CERT'] = Buffer.from(dummyPem, 'utf8').toString('base64');
    const caTls = resolvePostgresSslConfig(cleanSupabaseConn);
    assert.equal(caTls.tlsMode, 'verify-full');
    assert.equal(caTls.rootCaLoaded, true);
    assert.equal((caTls.ssl as { rejectUnauthorized: boolean }).rejectUnauthorized, true);
    assert.equal((caTls.ssl as { ca?: string }).ca, dummyPem);
    assert.equal(
      typeof (caTls.ssl as { checkServerIdentity?: unknown }).checkServerIdentity,
      'function'
    );

    // Localhost explicitly disabling TLS is allowed cleanly
    delete process.env['SUPABASE_DB_CA_CERT'];
    const localTls = resolvePostgresSslConfig(
      'postgresql://postgres:pw@127.0.0.1:5432/novaweb?sslmode=disable'
    );
    assert.equal(localTls.ssl, false);
    assert.equal(localTls.tlsMode, 'disabled');

    // Remote PGSSLMODE=no-verify is strictly forbidden
    process.env['PGSSLMODE'] = 'no-verify';
    assert.throws(() => resolvePostgresSslConfig(cleanSupabaseConn), /Insecure PostgreSQL TLS mode/);
  });

  it('prioritizes Supabase Storage when configured and falls back safely to PostgreSQL BYTEA', async () => {
    await runMigrationsUp();
    const db = await getDb();

    delete process.env['MEDIA_STORAGE_PROVIDER'];
    delete process.env['SUPABASE_URL'];
    delete process.env['SUPABASE_SERVICE_ROLE_KEY'];
    delete process.env['R2_ACCOUNT_ID'];
    delete process.env['S3_BUCKET'];
    delete process.env['BLOB_READ_WRITE_TOKEN'];

    const defaultProvider = resolveMediaStorageProvider();
    assert.equal(defaultProvider.name, 'database');

    const payload = Buffer.from('novaweb-supabase-media-check-2026', 'utf8');
    const storageKey = 'tests/sample-logo.png';
    const putMeta = await defaultProvider.putObject({
      key: storageKey,
      body: payload,
      contentType: 'image/png'
    });

    await db.insert(mediaAssets).values({
      filenameOriginal: 'sample-logo.png',
      storageProvider: putMeta.provider,
      storageBucket: 'novaweb-media',
      storageKey: putMeta.storageKey,
      publicUrl: putMeta.publicUrl,
      mimeType: 'image/png',
      byteSize: payload.byteLength,
      sha256: crypto.createHash('sha256').update(payload).digest('hex'),
      binaryData: payload,
      folder: 'tests'
    });

    const loaded = await new DatabaseMediaStorageProvider().getObject(storageKey);
    assert.ok(loaded);
    assert.equal(loaded.body.toString('utf8'), 'novaweb-supabase-media-check-2026');

    process.env['SUPABASE_URL'] = 'https://example-project.supabase.co';
    process.env['SUPABASE_SERVICE_ROLE_KEY'] = 'example-service-role-key-value';
    assert.equal(resolveMediaStorageProvider().name, 'supabase');
  });

  it('validates environment variables securely without exposing secrets to public config or logs', async () => {
    process.env['SUPABASE_URL'] = 'https://example-project.supabase.co';
    process.env['SUPABASE_ANON_KEY'] = 'anon-key-public-example';
    process.env['SUPABASE_SERVICE_ROLE_KEY'] = 'secret-service-role-example';
    process.env['SUPABASE_DB_URL'] = 'postgresql://postgres:secretpass@db.example.supabase.co:5432/postgres';
    process.env['SESSION_SECRET'] = 'a-very-long-random-session-secret-with-32-plus-chars';

    const strictCheck = validateEnvironment({ strict: true });
    assert.equal(strictCheck.valid, true);
    assert.equal(strictCheck.supabaseConfigured, true);
    assert.equal(strictCheck.databaseConfigured, true);

    const publicCfg = getPublicSupabaseConfig() as unknown as Record<string, unknown>;
    assert.equal(publicCfg['supabaseUrl'], 'https://example-project.supabase.co');
    assert.equal(publicCfg['supabaseAnonKey'], 'anon-key-public-example');
    assert.equal('supabaseServiceRoleKey' in publicCfg, false);
    assert.equal('supabaseDbUrl' in publicCfg, false);
    assert.equal('sessionSecret' in publicCfg, false);

    await closeDb();
    delete process.env['SUPABASE_DB_URL'];
    process.env['VERCEL'] = '1';
    const vercelEnvCheck = validateEnvironment({ strict: true });
    assert.equal(vercelEnvCheck.valid, false);
    assert.ok(vercelEnvCheck.missingRequired.includes('SUPABASE_DB_URL'));
    await assert.rejects(() => getDb(), /SUPABASE_DB_URL.*must be configured/);
  });
});
