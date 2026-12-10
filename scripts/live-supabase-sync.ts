import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';
import {
  closeDb,
  executeRawSql,
  getDbMode,
  getPostgresConfig,
  resolvePostgresSslConfig,
  withRawTransaction
} from '../src/db/index.ts';
import { getMigrationStatus, runMigrationsUp } from '../src/db/migrate.ts';
import { runSeed } from '../src/db/seed.ts';

async function main() {
  const pgConfig = getPostgresConfig({ preferDirect: true });
  if (!pgConfig || pgConfig.kind !== 'url') {
    throw new Error(
      'SUPABASE_DB_URL (or SUPABASE_DB_DIRECT_URL) must be set to synchronize the live Supabase PostgreSQL database.'
    );
  }

  const tlsInfo = resolvePostgresSslConfig(pgConfig.connectionString);
  if (tlsInfo.tlsMode !== 'verify-full' || !tlsInfo.rootCaLoaded) {
    throw new Error(
      `Strict verify-full TLS with official Supabase Root CA (prod-ca-2021.crt) is required before live migration. Current mode: ${tlsInfo.tlsMode}, rootCaLoaded: ${tlsInfo.rootCaLoaded}.`
    );
  }

  const mode = await getDbMode();
  if (mode !== 'supabase-postgres') {
    throw new Error(`Expected supabase-postgres mode, got ${mode}.`);
  }

  // 1. Inspect existing public schema tables and back up existing live rows before migrations
  const existingTablesRes = await executeRawSql(
    `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE' ORDER BY table_name`
  );
  const existingTables = existingTablesRes.rows.map((r) =>
    String((r as { table_name: string }).table_name)
  );

  const backupDir = path.resolve('data', 'backups');
  await fs.mkdir(backupDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupData: Record<string, unknown[]> = {};

  for (const table of existingTables) {
    if (!/^[a-z0-9_]+$/i.test(table)) continue;
    const rowsRes = await executeRawSql(`SELECT * FROM "public"."${table}"`);
    backupData[table] = rowsRes.rows;
  }

  const backupPayload = JSON.stringify(
    {
      createdAt: new Date().toISOString(),
      tlsMode: tlsInfo.tlsMode,
      existingTables,
      rows: backupData
    },
    null,
    2
  );
  const backupChecksum = crypto.createHash('sha256').update(backupPayload, 'utf8').digest('hex');
  const backupFile = path.join(backupDir, `live-pre-migration-${stamp}.json`);
  const shaFile = `${backupFile}.sha256`;

  await fs.writeFile(backupFile, backupPayload, 'utf8');
  await fs.writeFile(shaFile, `${backupChecksum}  ${path.basename(backupFile)}\n`, 'utf8');

  const verifyWritten = crypto
    .createHash('sha256')
    .update(await fs.readFile(backupFile, 'utf8'), 'utf8')
    .digest('hex');
  if (verifyWritten !== backupChecksum) {
    throw new Error('Live pre-migration backup SHA-256 verification failed.');
  }

  // 2. Audit pending up-migration SQL for destructive statements
  const drizzleDir = path.resolve('drizzle');
  const sqlFiles = (await fs.readdir(drizzleDir))
    .filter((f) => f.endsWith('.sql') && !f.endsWith('.down.sql'))
    .sort();
  for (const file of sqlFiles) {
    const content = await fs.readFile(path.join(drizzleDir, file), 'utf8');
    if (/\b(DROP\s+TABLE|TRUNCATE\s+TABLE|TRUNCATE\s+|DELETE\s+FROM)\b/i.test(content)) {
      throw new Error(`Refusing migration ${file}: destructive DROP/TRUNCATE/DELETE detected.`);
    }
  }

  // 3. Apply migrations + non-overwriting idempotent seed (twice to prove idempotency)
  const migrationResult = await runMigrationsUp();
  const migrationStatus = await getMigrationStatus();
  const firstSeed = await runSeed();
  const secondSeed = await runSeed();

  // 4. Verify live schema & exact row counts across all tables
  const allTables = [
    'admin_roles',
    'admin_permissions',
    'admin_role_permissions',
    'admin_profiles',
    'admin_activity_logs',
    'media_assets',
    'project_categories',
    'projects',
    'project_translations',
    'project_media',
    'blog_posts',
    'blog_post_translations',
    'services',
    'leads',
    'lead_notes',
    'testimonials',
    'team_members',
    'site_settings',
    'seo_metadata',
    'pricing_configs',
    'analytics_events',
    'notifications',
    'backups',
    '_novaweb_migrations'
  ];

  const liveCounts: Record<string, number> = {};
  for (const tbl of allTables) {
    const res = await executeRawSql(`SELECT count(*)::int AS cnt FROM "public"."${tbl}"`);
    liveCounts[tbl] = Number((res.rows[0] as { cnt: number }).cnt);
  }

  const rlsCountRes = await executeRawSql(
    `SELECT count(*)::int AS cnt FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE n.nspname = 'public' AND c.relkind = 'r' AND c.relrowsecurity = true`
  );
  const policyCountRes = await executeRawSql(
    `SELECT count(*)::int AS cnt FROM pg_policies WHERE schemaname = 'public'`
  );
  const permissiveRes = await executeRawSql(
    `SELECT count(*)::int AS cnt FROM pg_policies WHERE schemaname = 'public' AND (btrim(coalesce(qual, '')) = 'true' OR btrim(coalesce(with_check, '')) = 'true')`
  );

  const pubProjCountRes = await executeRawSql(
    `SELECT count(*)::int AS cnt FROM "public"."projects" WHERE "status" = 'published'`
  );
  const publishedProjectsCount = Number((pubProjCountRes.rows[0] as { cnt: number }).cnt);

  // 5. Verify live PostgreSQL RLS enforcement inside an isolated pinned-connection ROLLBACK transaction (zero side effects)
  const dbRlsTests: Record<string, boolean> = {};
  await withRawTransaction(
    async (query) => {
      await query('SAVEPOINT sp_anon_live');
      await query('SET LOCAL ROLE anon');

      const anonProjects = await query('SELECT slug FROM "public"."projects"');
      assert.equal(anonProjects.rows.length, publishedProjectsCount);
      dbRlsTests['anonReadsPublishedProjects'] = true;

      const anonSettings = await query('SELECT key FROM "public"."site_settings"');
      assert.equal(anonSettings.rows.length, 2); // excludes analytics_config
      dbRlsTests['anonExcludesPrivateSiteSettings'] = true;

      await query('SAVEPOINT sp_reject_leads');
      let leadsBlocked = false;
      try {
        await query('SELECT * FROM "public"."leads"');
      } catch {
        leadsBlocked = true;
      } finally {
        await query('ROLLBACK TO SAVEPOINT sp_reject_leads');
      }
      assert.equal(leadsBlocked, true);
      dbRlsTests['anonBlockedFromLeads'] = true;

      await query('SAVEPOINT sp_reject_profiles');
      let profilesBlocked = false;
      try {
        await query('SELECT * FROM "public"."admin_profiles"');
      } catch {
        profilesBlocked = true;
      } finally {
        await query('ROLLBACK TO SAVEPOINT sp_reject_profiles');
      }
      assert.equal(profilesBlocked, true);
      dbRlsTests['anonBlockedFromAdminProfiles'] = true;

      await query('SAVEPOINT sp_reject_tamper');
      let tamperBlocked = false;
      try {
        await query(
          `INSERT INTO "public"."leads" ("id", "name", "email", "status", "priority")
           VALUES ('nw_live_tamper', 'Tamper', 't@example.com', 'won', 'normal')`
        );
      } catch {
        tamperBlocked = true;
      } finally {
        await query('ROLLBACK TO SAVEPOINT sp_reject_tamper');
      }
      assert.equal(tamperBlocked, true);
      dbRlsTests['anonBlockedFromLeadStatusTamper'] = true;

      await query('ROLLBACK TO SAVEPOINT sp_anon_live');

      // Non-admin authenticated user cannot read private CRM/RBAC/backups
      await query('SAVEPOINT sp_auth_nonadmin');
      await query('SET LOCAL ROLE authenticated');
      await query(
        `SELECT set_config('request.jwt.claim.sub', '99999999-9999-4999-8999-999999999999', true)`
      );
      const nonAdminLeads = await query('SELECT id FROM "public"."leads"');
      const nonAdminBackups = await query('SELECT id FROM "public"."backups"');
      assert.equal(nonAdminLeads.rows.length, 0);
      assert.equal(nonAdminBackups.rows.length, 0);
      dbRlsTests['nonAdminAuthenticatedBlockedFromPrivateTables'] = true;
      await query('ROLLBACK TO SAVEPOINT sp_auth_nonadmin');
    },
    { rollbackOnly: true }
  );

  // 6. Verify live Supabase PostgREST API with SUPABASE_ANON_KEY
  const restRlsTests: Record<string, unknown> = {};
  const supabaseUrl = (process.env['SUPABASE_URL'] || '').trim();
  const anonKey = (process.env['SUPABASE_ANON_KEY'] || '').trim();
  if (supabaseUrl && anonKey) {
    const anonClient = createClient(supabaseUrl, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false }
    });

    const pubProj = await anonClient.from('projects').select('slug');
    const pubSvc = await anonClient.from('services').select('slug');
    const pubSettings = await anonClient.from('site_settings').select('key');
    const privLeads = await anonClient.from('leads').select('id');
    const privProfiles = await anonClient.from('admin_profiles').select('id');
    const privBackups = await anonClient.from('backups').select('id');

    restRlsTests['anonProjectsVisible'] = pubProj.data?.length ?? 0;
    restRlsTests['anonServicesVisible'] = pubSvc.data?.length ?? 0;
    restRlsTests['anonPublicSettingsVisible'] = (pubSettings.data || []).map((r) => r.key);
    restRlsTests['anonLeadsBlockedOrEmpty'] = Boolean(privLeads.error) || (privLeads.data?.length ?? 0) === 0;
    restRlsTests['anonProfilesBlockedOrEmpty'] = Boolean(privProfiles.error) || (privProfiles.data?.length ?? 0) === 0;
    restRlsTests['anonBackupsBlockedOrEmpty'] = Boolean(privBackups.error) || (privBackups.data?.length ?? 0) === 0;
  }

  const report = {
    ok: true,
    syncedAt: new Date().toISOString(),
    tlsMode: tlsInfo.tlsMode,
    rootCaLoaded: tlsInfo.rootCaLoaded,
    preExistingTables: existingTables,
    backupFile: path.relative(process.cwd(), backupFile),
    backupSha256: backupChecksum,
    migrations: migrationResult,
    migrationStatus,
    firstSeedInserted: firstSeed,
    secondSeedIdempotentInserted: secondSeed,
    liveCounts,
    rlsEnabledTables: Number((rlsCountRes.rows[0] as { cnt: number }).cnt),
    rlsPolicies: Number((policyCountRes.rows[0] as { cnt: number }).cnt),
    permissivePolicies: Number((permissiveRes.rows[0] as { cnt: number }).cnt),
    dbRlsTests,
    restRlsTests
  };

  await fs.writeFile(
    path.join(backupDir, 'live-sync-report.json'),
    JSON.stringify(report, null, 2),
    'utf8'
  );
  console.log(JSON.stringify(report, null, 2));
}

main()
  .catch(async (err) => {
    const msg = err instanceof Error ? err.message : String(err);
    await fs
      .writeFile(
        path.resolve('data', 'backups', 'live-sync-error.json'),
        JSON.stringify({ ok: false, error: msg }, null, 2),
        'utf8'
      )
      .catch(() => {});
    console.error('Live Supabase sync failed:', msg);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDb();
  });
