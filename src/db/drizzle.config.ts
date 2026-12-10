import { defineConfig } from 'drizzle-kit';
import * as dotenv from 'dotenv';

dotenv.config({ quiet: true });

// For Drizzle Kit DDL migrations against Supabase, prefer direct / session-mode connection
const connectionString =
  process.env['SUPABASE_DB_DIRECT_URL'] ||
  process.env['SUPABASE_DB_URL'] ||
  process.env['DATABASE_URL'] ||
  process.env['POSTGRES_URL'] ||
  process.env['POSTGRES_PRISMA_URL'];

const host = process.env['PGHOST'];
const user = process.env['PGUSER'];
const password = process.env['PGPASSWORD'];
const database = process.env['PGDATABASE'];
const port = process.env['PGPORT'] ? Number(process.env['PGPORT']) : 5432;

const dbCredentials = connectionString
  ? { url: connectionString }
  : host && user && database
    ? {
        host,
        port,
        user,
        password: password || '',
        database,
        ssl: process.env['PGSSLMODE'] === 'disable' ? false : ('require' as const)
      }
    : undefined;

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  schemaFilter: ['public'],
  ...(dbCredentials ? { dbCredentials } : {}),
  verbose: true,
  strict: true
});
