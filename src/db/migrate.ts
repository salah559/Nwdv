import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import { executeRawSql, closeDb, getDbMode, withRawTransaction } from './index.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DRIZZLE_DIR = path.resolve(__dirname, '..', '..', 'drizzle');

const MIGRATION_TABLE_CREATE_SQL = `
CREATE TABLE IF NOT EXISTS "_novaweb_migrations" (
  "id" serial PRIMARY KEY NOT NULL,
  "name" text NOT NULL UNIQUE,
  "checksum" text NOT NULL,
  "applied_at" timestamp with time zone DEFAULT now() NOT NULL
)
`;

const MIGRATION_TABLE_RLS_SQL = `
ALTER TABLE "public"."_novaweb_migrations" ENABLE ROW LEVEL SECURITY
`;

async function ensureMigrationTable() {
  await executeRawSql(MIGRATION_TABLE_CREATE_SQL);
  await executeRawSql(MIGRATION_TABLE_RLS_SQL);
}

function splitStatements(sqlContent: string): string[] {
  return sqlContent
    .split('--> statement-breakpoint')
    .map((chunk) =>
      chunk
        .split('\n')
        .filter((line) => !line.trimStart().startsWith('--'))
        .join('\n')
        .trim()
    )
    .filter(Boolean);
}

async function listUpMigrations(): Promise<string[]> {
  const entries = await fs.readdir(DRIZZLE_DIR);
  return entries
    .filter((f) => f.endsWith('.sql') && !f.endsWith('.down.sql'))
    .sort((a, b) => a.localeCompare(b));
}

export async function runMigrationsUp(): Promise<{ applied: string[]; skipped: string[] }> {
  await ensureMigrationTable();
  const existing = await executeRawSql('SELECT name FROM "_novaweb_migrations" ORDER BY id ASC');
  const appliedSet = new Set(existing.rows.map((r) => String((r as { name: string }).name)));

  const files = await listUpMigrations();
  const applied: string[] = [];
  const skipped: string[] = [];

  for (const file of files) {
    if (appliedSet.has(file)) {
      skipped.push(file);
      continue;
    }

    const fullPath = path.join(DRIZZLE_DIR, file);
    const content = await fs.readFile(fullPath, 'utf8');
    const checksum = crypto.createHash('sha256').update(content, 'utf8').digest('hex');
    const statements = splitStatements(content);

    await withRawTransaction(async (query) => {
      for (const stmt of statements) {
        await query(stmt);
      }
      await query('INSERT INTO "_novaweb_migrations" (name, checksum) VALUES ($1, $2)', [
        file,
        checksum
      ]);
    });
    applied.push(file);
  }

  return { applied, skipped };
}

export async function rollbackLastMigration(): Promise<{ rolledBack: string | null }> {
  await ensureMigrationTable();
  const res = await executeRawSql(
    'SELECT id, name FROM "_novaweb_migrations" ORDER BY id DESC LIMIT 1'
  );
  if (!res.rows.length) {
    return { rolledBack: null };
  }

  const latest = res.rows[0] as { id: number; name: string };
  const downName = latest.name.replace(/\.sql$/, '.down.sql');
  const downPath = path.join(DRIZZLE_DIR, downName);

  const downSql = await fs.readFile(downPath, 'utf8');
  const statements = splitStatements(downSql);

  await withRawTransaction(async (query) => {
    for (const stmt of statements) {
      await query(stmt);
    }
    await query('DELETE FROM "_novaweb_migrations" WHERE id = $1', [latest.id]);
  });

  return { rolledBack: latest.name };
}

export async function getMigrationStatus() {
  await ensureMigrationTable();
  const existing = await executeRawSql(
    'SELECT name, checksum, applied_at FROM "_novaweb_migrations" ORDER BY id ASC'
  );
  const files = await listUpMigrations();
  const appliedMap = new Map(
    existing.rows.map((r) => {
      const row = r as { name: string; checksum: string; applied_at: string };
      return [row.name, row];
    })
  );

  return files.map((file) => ({
    name: file,
    applied: appliedMap.has(file),
    appliedAt: appliedMap.get(file)?.applied_at ?? null,
    downFileExists: true
  }));
}

async function main() {
  const cmd = process.argv[2] || 'up';
  const mode = await getDbMode();
  if (cmd === 'up') {
    const res = await runMigrationsUp();
    console.log(JSON.stringify({ ok: true, mode, command: 'up', ...res }, null, 2));
  } else if (cmd === 'down') {
    const res = await rollbackLastMigration();
    console.log(JSON.stringify({ ok: true, mode, command: 'down', ...res }, null, 2));
  } else if (cmd === 'status') {
    const status = await getMigrationStatus();
    console.log(JSON.stringify({ ok: true, mode, command: 'status', migrations: status }, null, 2));
  } else {
    throw new Error(`Unknown migration command: ${cmd}. Use up | down | status.`);
  }
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isDirectRun) {
  main()
    .catch((err) => {
      console.error('Migration failed:', err);
      process.exitCode = 1;
    })
    .finally(async () => {
      await closeDb();
    });
}
