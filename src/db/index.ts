import fsSync from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import tls from 'node:tls';
import { fileURLToPath } from 'node:url';
import * as dotenv from 'dotenv';
import { sql } from 'drizzle-orm';
import { drizzle as drizzlePg, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { drizzle as drizzlePglite } from 'drizzle-orm/pglite';
import { Pool } from 'pg';
import * as schema from './schema.ts';

dotenv.config({ quiet: true });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..', '..');

export type AppDatabase = NodePgDatabase<typeof schema>;
export type DatabaseDriverMode = 'supabase-postgres' | 'pglite';

interface DbState {
  db: AppDatabase | null;
  pool: Pool | null;
  pglite: { close: () => Promise<void>; query: (sqlText: string, params?: unknown[]) => Promise<{ rows: unknown[] }> } | null;
  mode: DatabaseDriverMode | null;
}

declare global {
  var _novawebDbState: DbState | undefined;
}

function getState(): DbState {
  if (!globalThis._novawebDbState) {
    globalThis._novawebDbState = { db: null, pool: null, pglite: null, mode: null };
  }
  return globalThis._novawebDbState;
}

export function isVercelRuntime(): boolean {
  return Boolean(process.env['VERCEL'] || process.env['VERCEL_ENV'] || process.env['VERCEL_REGION']);
}

export function getPostgresConfig(options: { preferDirect?: boolean } = {}) {
  const connectionString = (
    (options.preferDirect ? process.env['SUPABASE_DB_DIRECT_URL'] : '') ||
    process.env['SUPABASE_DB_URL'] ||
    process.env['DATABASE_URL'] ||
    process.env['POSTGRES_URL'] ||
    process.env['POSTGRES_PRISMA_URL'] ||
    ''
  ).trim();

  if (connectionString) {
    return { kind: 'url' as const, connectionString };
  }

  const host = (process.env['PGHOST'] || '').trim();
  const user = (process.env['PGUSER'] || '').trim();
  const password = process.env['PGPASSWORD'] || '';
  const database = (process.env['PGDATABASE'] || '').trim();
  const port = process.env['PGPORT'] ? Number(process.env['PGPORT']) : 5432;

  if (host && user && database) {
    return { kind: 'params' as const, host, user, password, database, port };
  }

  return null;
}

function loadSupabaseRootCa(): string | undefined {
  const inline = (process.env['SUPABASE_DB_CA_CERT'] || '').trim();
  if (inline) {
    if (inline.includes('BEGIN CERTIFICATE')) {
      return inline.replace(/\\n/g, '\n');
    }
    try {
      const decoded = Buffer.from(inline, 'base64').toString('utf8');
      if (decoded.includes('BEGIN CERTIFICATE')) return decoded;
    } catch {
      // ignore invalid base64
    }
  }

  const candidatePaths = [
    process.env['SUPABASE_DB_CA_PATH'],
    path.resolve(ROOT_DIR, 'certs', 'prod-ca-2021.crt'),
    process.env['HOME'] ? path.join(process.env['HOME'], '.postgresql', 'root.crt') : undefined,
    process.env['HOME'] ? path.join(process.env['HOME'], '.postgres', 'root.crt') : undefined
  ].filter((p): p is string => Boolean(p && p.trim()));

  for (const p of candidatePaths) {
    try {
      const raw = fsSync.readFileSync(p, 'utf8');
      if (raw.includes('BEGIN CERTIFICATE')) return raw;
    } catch {
      // continue checking candidates
    }
  }
  return undefined;
}

function isLocalPostgresTarget(connectionString?: string): boolean {
  if (!connectionString) return false;
  try {
    const parsed = new URL(connectionString);
    const host = parsed.hostname.toLowerCase();
    return host === 'localhost' || host === '127.0.0.1' || host === '::1';
  } catch {
    return connectionString.includes('localhost') || connectionString.includes('127.0.0.1');
  }
}

export function sanitizePostgresConnectionString(connectionString: string): string {
  if (isLocalPostgresTarget(connectionString)) return connectionString;
  try {
    const parsed = new URL(connectionString);
    // Remove URL-level sslmode/sslrootcert so pg never overrides explicit verify-full options
    parsed.searchParams.delete('sslmode');
    parsed.searchParams.delete('sslrootcert');
    parsed.searchParams.delete('sslcert');
    parsed.searchParams.delete('sslkey');
    return parsed.toString();
  } catch {
    return connectionString;
  }
}

export function resolvePostgresSslConfig(connectionString?: string) {
  const modeEnv = (process.env['PGSSLMODE'] || '').trim().toLowerCase();
  const isLocal = isLocalPostgresTarget(connectionString);

  if (isLocal && (modeEnv === 'disable' || connectionString?.includes('sslmode=disable'))) {
    return { ssl: false as const, tlsMode: 'disabled', rootCaLoaded: false };
  }

  if (
    !isLocal &&
    (modeEnv === 'disable' ||
      modeEnv === 'allow' ||
      modeEnv === 'prefer' ||
      modeEnv === 'no-verify' ||
      (connectionString && /sslmode=(disable|allow|prefer|no-verify)/i.test(connectionString)))
  ) {
    throw new Error(
      'Insecure PostgreSQL TLS mode is disallowed for remote databases. Remove PGSSLMODE/sslmode downgrade and configure the Supabase Root CA (prod-ca-2021.crt) for verify-full.'
    );
  }

  const ca = loadSupabaseRootCa();
  const sslOptions: tls.ConnectionOptions & { rejectUnauthorized: true } = ca
    ? {
        rejectUnauthorized: true,
        ca,
        checkServerIdentity: (hostname, cert) => tls.checkServerIdentity(hostname, cert)
      }
    : {
        rejectUnauthorized: true,
        checkServerIdentity: (hostname, cert) => tls.checkServerIdentity(hostname, cert)
      };

  return {
    ssl: sslOptions,
    tlsMode: ca ? 'verify-full' : 'strict-system-ca',
    rootCaLoaded: Boolean(ca)
  };
}

export async function getDb(): Promise<AppDatabase> {
  const state = getState();
  if (state.db) return state.db;

  const pgConfig = getPostgresConfig();
  if (pgConfig) {
    const tlsConfig = resolvePostgresSslConfig(
      pgConfig.kind === 'url' ? pgConfig.connectionString : undefined
    );
    // Serverless runtimes use lower per-instance pool size compatible with Supabase Supavisor
    const maxConnections = isVercelRuntime() ? 3 : 10;

    const pool = new Pool(
      pgConfig.kind === 'url'
        ? {
            connectionString: sanitizePostgresConnectionString(pgConfig.connectionString),
            max: maxConnections,
            idleTimeoutMillis: 20000,
            connectionTimeoutMillis: 15000,
            ssl: tlsConfig.ssl
          }
        : {
            host: pgConfig.host,
            port: pgConfig.port,
            user: pgConfig.user,
            password: pgConfig.password,
            database: pgConfig.database,
            max: maxConnections,
            idleTimeoutMillis: 20000,
            connectionTimeoutMillis: 15000,
            ssl: tlsConfig.ssl
          }
    );

    pool.on('error', (err) => {
      console.error('Unexpected Supabase/PostgreSQL pool client error:', err.message);
    });

    state.pool = pool;
    state.mode = 'supabase-postgres';
    state.db = drizzlePg(pool, { schema });
    return state.db;
  }

  // Strictly forbid ephemeral filesystem persistence on Vercel
  if (isVercelRuntime()) {
    throw new Error(
      'Database configuration missing: SUPABASE_DB_URL (or DATABASE_URL) must be configured in Vercel environment variables.'
    );
  }

  // Local Node.js PostgreSQL WASM engine (uses identical pg-core schema & PostgreSQL migrations when offline)
  const dataDir =
    process.env['PGLITE_DATA_DIR'] === 'memory://'
      ? 'memory://'
      : path.resolve(ROOT_DIR, process.env['PGLITE_DATA_DIR'] || 'data/pgdata');

  if (dataDir !== 'memory://') {
    await fs.mkdir(dataDir, { recursive: true });
  }

  const { PGlite } = await import('@electric-sql/pglite');
  const client = dataDir === 'memory://' ? new PGlite() : new PGlite(dataDir);
  await client.waitReady;

  state.pglite = client;
  state.mode = 'pglite';
  state.db = drizzlePglite(client, { schema }) as unknown as AppDatabase;
  return state.db;
}

export async function getDbMode(): Promise<DatabaseDriverMode> {
  await getDb();
  const mode = getState().mode;
  if (!mode) throw new Error('Database mode is unavailable.');
  return mode;
}

export async function executeRawSql(statement: string, params: unknown[] = []) {
  await getDb();
  const state = getState();
  if (state.pool) {
    return state.pool.query(statement, params);
  }
  if (state.pglite) {
    return state.pglite.query(statement, params);
  }
  throw new Error('Database driver not initialized.');
}

export type RawQueryFn = (statement: string, params?: unknown[]) => Promise<{ rows: unknown[] }>;

export async function withRawTransaction<T>(
  fn: (query: RawQueryFn) => Promise<T>,
  options: { rollbackOnly?: boolean } = {}
): Promise<T> {
  await getDb();
  const state = getState();

  if (state.pool) {
    const client = await state.pool.connect();
    try {
      await client.query('BEGIN');
      const result = await fn((stmt, params = []) => client.query(stmt, params));
      await client.query(options.rollbackOnly ? 'ROLLBACK' : 'COMMIT');
      return result;
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      throw err;
    } finally {
      client.release();
    }
  }

  if (state.pglite) {
    try {
      await state.pglite.query('BEGIN');
      const result = await fn((stmt, params = []) => state.pglite!.query(stmt, params));
      await state.pglite.query(options.rollbackOnly ? 'ROLLBACK' : 'COMMIT');
      return result;
    } catch (err) {
      await state.pglite.query('ROLLBACK').catch(() => {});
      throw err;
    }
  }

  throw new Error('Database driver not initialized.');
}

export async function closeDb(): Promise<void> {
  const state = getState();
  if (state.pool) {
    await state.pool.end();
  }
  if (state.pglite) {
    await state.pglite.close();
  }
  state.db = null;
  state.pool = null;
  state.pglite = null;
  state.mode = null;
}

export async function verifyDatabaseConnection(): Promise<{
  ok: boolean;
  mode: DatabaseDriverMode;
  version: string;
  tableCount: number;
}> {
  const db = await getDb();
  const mode = getState().mode || 'supabase-postgres';
  const versionRes = await db.execute(sql`SELECT version() AS version`);
  const tablesRes = await db.execute(
    sql`SELECT count(*)::int AS cnt FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE'`
  );

  const versionRow = (versionRes.rows[0] || {}) as { version?: string };
  const tableRow = (tablesRes.rows[0] || {}) as { cnt?: number | string };

  return {
    ok: true,
    mode,
    version: String(versionRow.version || 'PostgreSQL').split(',')[0],
    tableCount: Number(tableRow.cnt || 0)
  };
}
