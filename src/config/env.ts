import crypto from 'node:crypto';
import * as dotenv from 'dotenv';

dotenv.config({ quiet: true });

export interface EnvValidationResult {
  valid: boolean;
  isProduction: boolean;
  isVercel: boolean;
  supabaseConfigured: boolean;
  databaseConfigured: boolean;
  missingRequired: string[];
  warnings: string[];
  errors: string[];
}

export interface ServerEnvConfig {
  port: number;
  siteUrl: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
  supabaseServiceRoleKey: string;
  supabaseDbUrl: string;
  supabaseDbDirectUrl: string;
  supabaseStorageBucket: string;
  sessionSecret: string;
  adminKey: string;
}

export interface PublicSupabaseConfig {
  supabaseUrl: string;
  supabaseAnonKey: string;
  siteUrl: string;
}

let volatileDevSessionSecret: string | null = null;

function isValidHttpUrl(raw: string): boolean {
  if (!raw) return false;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isValidPostgresUrl(raw: string): boolean {
  if (!raw) return false;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'postgres:' || parsed.protocol === 'postgresql:';
  } catch {
    return false;
  }
}

export function isVercelEnvironment(): boolean {
  return Boolean(
    process.env['VERCEL'] || process.env['VERCEL_ENV'] || process.env['VERCEL_REGION']
  );
}

export function isProductionEnvironment(): boolean {
  return (
    process.env['NODE_ENV'] === 'production' ||
    process.env['VERCEL_ENV'] === 'production'
  );
}

/**
 * Validates environment variables at server startup without ever exposing secrets in output.
 */
export function validateEnvironment(options: { strict?: boolean } = {}): EnvValidationResult {
  const isVercel = isVercelEnvironment();
  const isProduction = isProductionEnvironment();
  const strict = options.strict ?? (isProduction || isVercel);

  const supabaseUrl = (process.env['SUPABASE_URL'] || '').trim();
  const supabaseAnonKey = (process.env['SUPABASE_ANON_KEY'] || '').trim();
  const supabaseServiceRoleKey = (process.env['SUPABASE_SERVICE_ROLE_KEY'] || '').trim();
  const supabaseDbUrl = (
    process.env['SUPABASE_DB_URL'] ||
    process.env['DATABASE_URL'] ||
    process.env['POSTGRES_URL'] ||
    ''
  ).trim();
  const siteUrl = (process.env['SITE_URL'] || '').trim();
  const sessionSecret = (process.env['SESSION_SECRET'] || '').trim();

  const missingRequired: string[] = [];
  const warnings: string[] = [];
  const errors: string[] = [];

  const requiredKeys: Array<[string, string]> = [
    ['SUPABASE_URL', supabaseUrl],
    ['SUPABASE_ANON_KEY', supabaseAnonKey],
    ['SUPABASE_SERVICE_ROLE_KEY', supabaseServiceRoleKey],
    ['SUPABASE_DB_URL', supabaseDbUrl]
  ];

  for (const [name, val] of requiredKeys) {
    if (!val) {
      missingRequired.push(name);
    }
  }

  if (supabaseUrl && !isValidHttpUrl(supabaseUrl)) {
    errors.push('SUPABASE_URL must be a valid HTTP/HTTPS URL.');
  }

  if (supabaseDbUrl && !isValidPostgresUrl(supabaseDbUrl)) {
    errors.push('SUPABASE_DB_URL must use a valid postgres:// or postgresql:// URI scheme.');
  }

  if (siteUrl && !isValidHttpUrl(siteUrl)) {
    errors.push('SITE_URL must be a valid HTTP/HTTPS URL when configured.');
  }

  if (!sessionSecret) {
    if (strict) {
      missingRequired.push('SESSION_SECRET');
    } else {
      warnings.push(
        'SESSION_SECRET is not configured; using an ephemeral in-memory key for this development process.'
      );
    }
  } else if (sessionSecret.length < 32) {
    const msg = 'SESSION_SECRET should be at least 32 characters long.';
    if (strict) errors.push(msg);
    else warnings.push(msg);
  }

  if (
    supabaseAnonKey &&
    supabaseServiceRoleKey &&
    supabaseAnonKey === supabaseServiceRoleKey
  ) {
    errors.push('SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY must not be identical.');
  }

  if (missingRequired.length > 0) {
    const msg = `Missing environment variable(s): ${missingRequired.join(', ')}.`;
    if (strict) errors.push(msg);
    else warnings.push(`${msg} Running in local preview mode until configured.`);
  }

  return {
    valid: errors.length === 0 && (!strict || missingRequired.length === 0),
    isProduction,
    isVercel,
    supabaseConfigured: Boolean(supabaseUrl && supabaseAnonKey && supabaseServiceRoleKey),
    databaseConfigured: Boolean(supabaseDbUrl),
    missingRequired,
    warnings,
    errors
  };
}

/**
 * Returns server-side configuration. Never pass this object to browser bundles or API responses.
 */
export function getServerEnvConfig(): ServerEnvConfig {
  const configuredSecret = (process.env['SESSION_SECRET'] || '').trim();
  if (!configuredSecret && !volatileDevSessionSecret) {
    volatileDevSessionSecret = crypto.randomBytes(32).toString('hex');
  }

  const supabaseDbUrl = (
    process.env['SUPABASE_DB_URL'] ||
    process.env['DATABASE_URL'] ||
    process.env['POSTGRES_URL'] ||
    ''
  ).trim();

  return {
    port: Number(process.env['PORT']) || 3000,
    siteUrl: (process.env['SITE_URL'] || '').trim(),
    supabaseUrl: (process.env['SUPABASE_URL'] || '').trim(),
    supabaseAnonKey: (process.env['SUPABASE_ANON_KEY'] || '').trim(),
    supabaseServiceRoleKey: (process.env['SUPABASE_SERVICE_ROLE_KEY'] || '').trim(),
    supabaseDbUrl,
    supabaseDbDirectUrl: (process.env['SUPABASE_DB_DIRECT_URL'] || supabaseDbUrl).trim(),
    supabaseStorageBucket: (process.env['SUPABASE_STORAGE_BUCKET'] || 'novaweb-media').trim(),
    sessionSecret: configuredSecret || volatileDevSessionSecret || '',
    adminKey: (process.env['ADMIN_KEY'] || '').trim()
  };
}

/**
 * Public-safe browser configuration ONLY (never includes service role keys, DB URLs, or session secrets).
 */
export function getPublicSupabaseConfig(): PublicSupabaseConfig {
  return {
    supabaseUrl: (process.env['SUPABASE_URL'] || '').trim(),
    supabaseAnonKey: (process.env['SUPABASE_ANON_KEY'] || '').trim(),
    siteUrl: (process.env['SITE_URL'] || '').trim()
  };
}
