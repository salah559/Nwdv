import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import tls from 'node:tls';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';
import { sql } from 'drizzle-orm';
import { drizzle as drizzlePg } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { extractAdminKey, safeEqual } from './security.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function loadSupabaseRootCa() {
  const inline = (process.env.SUPABASE_DB_CA_CERT || '').trim();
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
    process.env.SUPABASE_DB_CA_PATH,
    path.resolve(ROOT_DIR, 'certs', 'prod-ca-2021.crt'),
    process.env.HOME ? path.join(process.env.HOME, '.postgresql', 'root.crt') : undefined,
    process.env.HOME ? path.join(process.env.HOME, '.postgres', 'root.crt') : undefined
  ].filter((p) => Boolean(p && p.trim()));

  for (const p of candidatePaths) {
    try {
      const raw = fs.readFileSync(p, 'utf8');
      if (raw.includes('BEGIN CERTIFICATE')) return raw;
    } catch {
      // ignore missing file
    }
  }
  return undefined;
}

function isLocalPostgresTarget(connStr) {
  if (!connStr) return false;
  try {
    const parsed = new URL(connStr);
    const host = parsed.hostname.toLowerCase();
    return host === 'localhost' || host === '127.0.0.1' || host === '::1';
  } catch {
    return connStr.includes('localhost') || connStr.includes('127.0.0.1');
  }
}

function sanitizePostgresConnectionString(connStr) {
  if (isLocalPostgresTarget(connStr)) return connStr;
  try {
    const parsed = new URL(connStr);
    parsed.searchParams.delete('sslmode');
    parsed.searchParams.delete('sslrootcert');
    parsed.searchParams.delete('sslcert');
    parsed.searchParams.delete('sslkey');
    return parsed.toString();
  } catch {
    return connStr;
  }
}

export function resolvePostgresSslOptions(connStr) {
  const modeEnv = (process.env.PGSSLMODE || '').trim().toLowerCase();
  const isLocal = isLocalPostgresTarget(connStr);

  if (isLocal && (modeEnv === 'disable' || (connStr && connStr.includes('sslmode=disable')))) {
    return { ssl: false, tlsMode: 'disabled', rootCaLoaded: false };
  }

  if (
    !isLocal &&
    (modeEnv === 'disable' ||
      modeEnv === 'allow' ||
      modeEnv === 'prefer' ||
      modeEnv === 'no-verify' ||
      (connStr && /sslmode=(disable|allow|prefer|no-verify)/i.test(connStr)))
  ) {
    throw new Error(
      'Insecure PostgreSQL TLS mode is disallowed for remote databases. Configure Supabase Root CA (prod-ca-2021.crt) for verify-full.'
    );
  }

  const ca = loadSupabaseRootCa();
  const sslOptions = ca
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

function sanitizeDiagnosticError(err) {
  if (!err) return null;
  const code = typeof err.code === 'string' ? err.code : '';
  let msg = typeof err.message === 'string' ? err.message : String(err);
  // Strip any credentials, URIs, tokens, or hosts before returning diagnostics
  msg = msg
    .replace(/postgres(?:ql)?:\/\/[^\s'"]+/gi, '[DB_URI_REDACTED]')
    .replace(/https?:\/\/[^\s'"]+/gi, '[URL_REDACTED]')
    .replace(/Bearer\s+[^\s'"]+/gi, 'Bearer [REDACTED]');
  return { code: code || null, message: msg.slice(0, 240) };
}

let pgPool = null;
let pgPoolConnStr = '';
let supabaseServerClient = null;
let supabaseClientKey = '';

function isVercelRuntime() {
  return Boolean(process.env.VERCEL || process.env.VERCEL_ENV || process.env.VERCEL_REGION);
}

function isProductionRuntime() {
  return process.env.NODE_ENV === 'production' || process.env.VERCEL_ENV === 'production';
}

function isValidHttpUrl(raw) {
  if (!raw) return false;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isValidPostgresUrl(raw) {
  if (!raw) return false;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'postgres:' || parsed.protocol === 'postgresql:';
  } catch {
    return false;
  }
}

/**
 * Validates required Supabase & application environment variables at startup
 * without exposing any secret values in errors or logs.
 */
export function validateBackendEnv({ strict } = {}) {
  const isVercel = isVercelRuntime();
  const isProd = isProductionRuntime();
  const enforceStrict = strict ?? (isProd || isVercel);

  const supabaseUrl = (process.env.SUPABASE_URL || '').trim();
  const supabaseAnonKey = (process.env.SUPABASE_ANON_KEY || '').trim();
  const supabaseServiceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const supabaseDbUrl = (
    process.env.SUPABASE_DB_URL ||
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    ''
  ).trim();
  const siteUrl = (process.env.SITE_URL || '').trim();
  const sessionSecret = (process.env.SESSION_SECRET || '').trim();

  const missing = [];
  const warnings = [];
  const errors = [];

  if (!supabaseUrl) missing.push('SUPABASE_URL');
  if (!supabaseAnonKey) missing.push('SUPABASE_ANON_KEY');
  if (!supabaseServiceRoleKey) missing.push('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseDbUrl) missing.push('SUPABASE_DB_URL');

  if (supabaseUrl && !isValidHttpUrl(supabaseUrl)) {
    errors.push('SUPABASE_URL must be a valid HTTP or HTTPS URL.');
  }
  if (supabaseDbUrl && !isValidPostgresUrl(supabaseDbUrl)) {
    errors.push('SUPABASE_DB_URL must use a postgres:// or postgresql:// connection string.');
  }
  if (siteUrl && !isValidHttpUrl(siteUrl)) {
    errors.push('SITE_URL must be a valid HTTP or HTTPS URL when set.');
  }

  if (!sessionSecret) {
    if (enforceStrict) {
      missing.push('SESSION_SECRET');
    } else {
      warnings.push('SESSION_SECRET is not set; using an ephemeral process secret for local preview.');
    }
  } else if (sessionSecret.length < 32) {
    const msg = 'SESSION_SECRET must be at least 32 characters long.';
    if (enforceStrict) errors.push(msg);
    else warnings.push(msg);
  }

  if (
    supabaseAnonKey &&
    supabaseServiceRoleKey &&
    supabaseAnonKey === supabaseServiceRoleKey
  ) {
    errors.push('SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY must be distinct keys.');
  }

  if (missing.length > 0) {
    const msg = `Incomplete backend configuration — missing: ${missing.join(', ')}.`;
    if (enforceStrict) errors.push(msg);
    else warnings.push(`${msg} Continuing in local preview fallback mode.`);
  }

  return {
    valid: errors.length === 0 && (!enforceStrict || missing.length === 0),
    isVercel,
    isProduction: isProd,
    supabaseConfigured: Boolean(supabaseUrl && supabaseAnonKey && supabaseServiceRoleKey),
    databaseConfigured: Boolean(supabaseDbUrl),
    missing,
    warnings,
    errors
  };
}

export function getPostgresPool() {
  const connStr = (
    process.env.SUPABASE_DB_URL ||
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    ''
  ).trim();

  if (!connStr) return null;

  if (pgPool && pgPoolConnStr === connStr) {
    return pgPool;
  }

  const tlsOptions = resolvePostgresSslOptions(connStr);

  pgPool = new Pool({
    connectionString: sanitizePostgresConnectionString(connStr),
    max: isVercelRuntime() ? 3 : 10,
    idleTimeoutMillis: 20000,
    connectionTimeoutMillis: 15000,
    ssl: tlsOptions.ssl
  });

  pgPool.on('error', (err) => {
    console.error('Supabase PostgreSQL pool error:', err && err.message ? err.message : 'pool error');
  });

  pgPoolConnStr = connStr;
  return pgPool;
}

export function getSupabaseServerClient() {
  const url = (process.env.SUPABASE_URL || '').trim();
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!url || !key) return null;

  const sig = `${url}::${key.length}`;
  if (supabaseServerClient && supabaseClientKey === sig) {
    return supabaseServerClient;
  }

  supabaseServerClient = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false
    }
  });
  supabaseClientKey = sig;
  return supabaseServerClient;
}

export async function persistInquiryToPostgres(record) {
  const pool = getPostgresPool();
  if (!pool) return false;

  const est = record.estimate && typeof record.estimate === 'object' ? record.estimate : null;
  const estValueDzd =
    est && typeof est.total_dzd === 'number' && Number.isFinite(est.total_dzd)
      ? Math.round(est.total_dzd)
      : null;

  await pool.query(
    `INSERT INTO "leads" (
      "id", "source", "name", "email", "phone", "company", "country",
      "subject", "message", "project_type", "package_name", "services",
      "budget", "timeline", "extra", "estimate_json", "estimated_value_dzd",
      "status", "priority", "received_at", "updated_at"
    ) VALUES (
      $1, $2, $3, $4, $5, $6, $7,
      $8, $9, $10, $11, $12,
      $13, $14, $15, $16::jsonb, $17,
      'new', 'normal', $18::timestamptz, NOW()
    )
    ON CONFLICT ("id") DO NOTHING`,
    [
      record.id,
      record.source || 'website',
      record.name,
      record.email,
      record.phone || '',
      record.company || '',
      record.country || '',
      record.subject || '',
      record.message || '',
      record.projectType || '',
      record.packageName || '',
      record.services || '',
      record.budget || '',
      record.timeline || '',
      record.extra || '',
      est ? JSON.stringify(est) : null,
      estValueDzd,
      record.receivedAt || new Date().toISOString()
    ]
  );
  return true;
}

export async function fetchInquiriesFromPostgres(limit = 250) {
  const pool = getPostgresPool();
  if (!pool) return null;

  const safeLimit = Math.max(1, Math.min(500, Number(limit) || 250));
  const res = await pool.query(
    `SELECT
      "id", "source", "name", "email", "phone", "company", "country",
      "subject", "message", "project_type" AS "projectType",
      "package_name" AS "packageName", "services", "budget", "timeline",
      "extra", "estimate_json" AS "estimate", "status", "priority",
      "estimated_value_dzd" AS "estimatedValueDzd", "received_at" AS "receivedAt"
    FROM "leads"
    ORDER BY "received_at" DESC
    LIMIT $1`,
    [safeLimit]
  );
  return res.rows;
}

export function roleHasPermission(roleSlug, permissions, requiredPermission) {
  if (!requiredPermission) return true;
  if (roleSlug === 'super_admin') return true;
  return Array.isArray(permissions) && permissions.includes(requiredPermission);
}

/**
 * Authorizes an admin request using a Supabase Auth Bearer JWT (linked to an active admin_profiles row
 * and verified against RBAC permissions) or an explicit configured ADMIN_KEY header.
 */
export async function authorizeAdminRequest(headers, { requiredPermission } = {}) {
  const adminKey = (process.env.ADMIN_KEY || '').trim();
  const providedToken = extractAdminKey(headers);

  if (adminKey && providedToken && safeEqual(providedToken, adminKey)) {
    return { authorized: true, method: 'admin_key', status: 200 };
  }

  const supabase = getSupabaseServerClient();
  const pool = getPostgresPool();

  if (!supabase && !adminKey) {
    return {
      authorized: false,
      status: 503,
      error: 'Admin authentication is not configured.'
    };
  }

  const authHeader = headers && typeof headers.authorization === 'string' ? headers.authorization : '';
  const bearerMatch = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
  const cookieHeader = headers && typeof headers.cookie === 'string' ? headers.cookie : '';
  const cookieToken = cookieHeader ? parseCookies(cookieHeader)['novaweb_session'] || '' : '';
  const jwt = (bearerMatch && bearerMatch[1] ? bearerMatch[1].trim() : '') || cookieToken.trim();

  if (!jwt || !supabase || !pool) {
    return { authorized: false, status: 401, error: 'Unauthorized' };
  }

  try {
    const { data, error } = await supabase.auth.getUser(jwt);
    if (error || !data || !data.user || !data.user.id) {
      return { authorized: false, status: 401, error: 'Unauthorized' };
    }

    const profileRes = await pool.query(
      `SELECT ap."id", ap."email", ap."display_name", ap."is_active", ar."id" AS "role_id", ar."slug" AS "role_slug"
       FROM "admin_profiles" ap
       JOIN "admin_roles" ar ON ar."id" = ap."role_id"
       WHERE ap."auth_user_id" = $1
       LIMIT 1`,
      [data.user.id]
    );

    if (!profileRes.rows.length || !profileRes.rows[0].is_active) {
      return { authorized: false, status: 403, error: 'Forbidden' };
    }

    const permRes = await pool.query(
      `SELECT p."key"
       FROM "admin_role_permissions" arp
       JOIN "admin_permissions" p ON p."id" = arp."permission_id"
       WHERE arp."role_id" = $1`,
      [profileRes.rows[0].role_id]
    );
    const permissions = permRes.rows.map((r) => r.key);

    if (!roleHasPermission(profileRes.rows[0].role_slug, permissions, requiredPermission)) {
      return { authorized: false, status: 403, error: 'Forbidden' };
    }

    return {
      authorized: true,
      method: 'supabase_auth',
      status: 200,
      admin: {
        authUserId: data.user.id,
        profileId: profileRes.rows[0].id,
        email: profileRes.rows[0].email,
        role: profileRes.rows[0].role_slug,
        permissions
      }
    };
  } catch {
    return { authorized: false, status: 401, error: 'Unauthorized' };
  }
}

export async function getHealthSummary() {
  const strictEnv = validateBackendEnv({ strict: true });

  const supabaseUrl = (process.env.SUPABASE_URL || '').trim();
  const anonKey = (process.env.SUPABASE_ANON_KEY || '').trim();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const dbUrl = (
    process.env.SUPABASE_DB_URL ||
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    ''
  ).trim();
  const bucketName = (process.env.SUPABASE_STORAGE_BUCKET || 'novaweb-media').trim();

  let tlsInfo = { tlsMode: 'unconfigured', rootCaLoaded: false };
  let dbConnected = false;
  let dbSelect1Ok = false;
  let dbError = null;
  let drizzleConnected = false;
  let drizzleError = null;

  let pool = null;
  try {
    if (dbUrl) {
      tlsInfo = resolvePostgresSslOptions(dbUrl);
    }
    pool = getPostgresPool();
  } catch (err) {
    tlsInfo = { tlsMode: 'rejected-insecure-tls', rootCaLoaded: false };
    dbError = sanitizeDiagnosticError(err);
  }

  if (pool) {
    try {
      const r = await pool.query('SELECT 1 AS ok');
      dbSelect1Ok = Boolean(r.rows[0] && Number(r.rows[0].ok) === 1);
      dbConnected = dbSelect1Ok;
    } catch (err) {
      dbError = sanitizeDiagnosticError(err);
    }

    if (dbConnected) {
      try {
        const drizzleDb = drizzlePg(pool);
        const dr = await drizzleDb.execute(sql`SELECT 1 AS ok`);
        drizzleConnected = Boolean(dr.rows[0] && Number(dr.rows[0].ok) === 1);
      } catch (err) {
        drizzleError = sanitizeDiagnosticError(err);
      }
    }
  }

  let storageChecked = false;
  let bucketExists = false;
  let bucketAccessible = false;
  let availableBucketsCount = 0;
  let storageError = null;

  let authInitialized = false;
  let authConfigured = false;
  let authError = null;

  if (supabaseUrl && serviceRoleKey) {
    try {
      const adminClient = getSupabaseServerClient();
      if (adminClient) {
        authInitialized = true;
        storageChecked = true;
        const { data: buckets, error: bErr } = await adminClient.storage.listBuckets();
        if (bErr) {
          storageError = sanitizeDiagnosticError(bErr);
        } else {
          availableBucketsCount = Array.isArray(buckets) ? buckets.length : 0;
          const match = Array.isArray(buckets) ? buckets.find((b) => b.name === bucketName) : null;
          bucketExists = Boolean(match);
          if (bucketExists) {
            const { error: listErr } = await adminClient.storage.from(bucketName).list('', { limit: 1 });
            bucketAccessible = !listErr;
            if (listErr) storageError = sanitizeDiagnosticError(listErr);
          } else {
            storageError = { code: 'BUCKET_NOT_FOUND', message: `Bucket "${bucketName}" was not found.` };
          }
        }
      }
    } catch (err) {
      storageError = sanitizeDiagnosticError(err);
    }
  }

  if (supabaseUrl && anonKey) {
    try {
      const resp = await fetch(`${supabaseUrl.replace(/\/+$/, '')}/auth/v1/settings`, {
        headers: { apikey: anonKey },
        signal: AbortSignal.timeout(8000)
      });
      authConfigured = resp.ok;
      if (!resp.ok) {
        authError = { code: `HTTP_${resp.status}`, message: 'Auth settings endpoint returned non-OK status.' };
      }
    } catch (err) {
      authError = sanitizeDiagnosticError(err);
    }
  }

  return {
    ok: !strictEnv.databaseConfigured || (dbConnected && drizzleConnected),
    service: 'novaweb',
    supabase: {
      configured: strictEnv.supabaseConfigured,
      authInitialized,
      authConfigured,
      authError,
      storageChecked,
      storageReady: strictEnv.supabaseConfigured,
      bucketName,
      bucketExists,
      bucketAccessible,
      availableBucketsCount,
      storageError
    },
    database: {
      configured: strictEnv.databaseConfigured,
      connected: dbConnected,
      select1Ok: dbSelect1Ok,
      drizzleConnected,
      tlsMode: tlsInfo.tlsMode,
      rootCaLoaded: tlsInfo.rootCaLoaded,
      mode: strictEnv.databaseConfigured ? 'supabase-postgres' : 'local-fallback',
      error: dbError,
      drizzleError
    },
    environment: {
      validStrict: strictEnv.valid,
      missingRequired: strictEnv.missing,
      errors: strictEnv.errors,
      warningsCount: strictEnv.warnings.length,
      formats: {
        supabaseUrlValid: /^https?:\/\/[^/\s]+/i.test(supabaseUrl),
        supabaseAnonKeyLength: anonKey.length,
        supabaseServiceRoleKeyLength: serviceRoleKey.length,
        supabaseDbUrlValidPg: /^postgres(ql)?:\/\//i.test(dbUrl),
        supabaseDbPort: (() => {
          try {
            return dbUrl ? new URL(dbUrl).port || '5432' : null;
          } catch {
            return null;
          }
        })(),
        sessionSecretLength: (process.env.SESSION_SECRET || '').trim().length,
        siteUrlPresent: Boolean((process.env.SITE_URL || '').trim()),
        databaseUrlConflict: Boolean(
          process.env.DATABASE_URL &&
          process.env.SUPABASE_DB_URL &&
          process.env.DATABASE_URL.trim() !== process.env.SUPABASE_DB_URL.trim()
        )
      }
    }
  };
}

export function parseCookies(cookieHeader) {
  const list = {};
  if (!cookieHeader || typeof cookieHeader !== 'string') return list;
  cookieHeader.split(';').forEach((cookie) => {
    const parts = cookie.split('=');
    if (parts.length >= 2) {
      const name = parts[0].trim();
      const val = parts.slice(1).join('=').trim();
      list[name] = decodeURIComponent(val);
    }
  });
  return list;
}

export function verifyCsrf(req) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return true;
  const adminKey = (process.env.ADMIN_KEY || '').trim();
  const providedAdminKey = extractAdminKey(req.headers);
  if (adminKey && providedAdminKey && safeEqual(providedAdminKey, adminKey)) {
    return true;
  }
  const cookies = parseCookies(req.headers.cookie);
  const cookieToken = cookies['novaweb_csrf'];
  const headerToken = req.headers['x-csrf-token'];
  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    return false;
  }
  return true;
}

export function setAuthCookies(res, sessionToken, csrfToken) {
  const isProd = process.env.NODE_ENV === 'production' || process.env.VERCEL_ENV === 'production';
  const cookieOpts = `HttpOnly; Path=/; Max-Age=${8 * 3600}; SameSite=Lax; ${isProd ? 'Secure;' : ''}`;
  const csrfOpts = `Path=/; Max-Age=${8 * 3600}; SameSite=Lax; ${isProd ? 'Secure;' : ''}`;
  res.setHeader('Set-Cookie', [
    `novaweb_session=${encodeURIComponent(sessionToken)}; ${cookieOpts}`,
    `novaweb_csrf=${encodeURIComponent(csrfToken)}; ${csrfOpts}`
  ]);
}

export function clearAuthCookies(res) {
  const isProd = process.env.NODE_ENV === 'production' || process.env.VERCEL_ENV === 'production';
  const cookieOpts = `HttpOnly; Path=/; Max-Age=0; SameSite=Lax; ${isProd ? 'Secure;' : ''}`;
  const csrfOpts = `Path=/; Max-Age=0; SameSite=Lax; ${isProd ? 'Secure;' : ''}`;
  res.setHeader('Set-Cookie', [
    `novaweb_session=; ${cookieOpts}`,
    `novaweb_csrf=; ${csrfOpts}`
  ]);
}

export async function recordAdminAuditLog({
  adminProfileId = null,
  authUserId = null,
  actorEmail = null,
  actorRole = null,
  action,
  resourceType,
  resourceId = null,
  detailsJson = {},
  ipAddress = null,
  userAgent = null
}) {
  const pool = getPostgresPool();
  if (!pool) return;
  try {
    await pool.query(
      `INSERT INTO "admin_activity_logs" (
        "admin_profile_id", "auth_user_id", "actor_email", "actor_role",
        "action", "resource_type", "resource_id", "details_json",
        "ip_address", "user_agent"
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9, $10)`,
      [
        adminProfileId,
        authUserId,
        actorEmail,
        actorRole,
        action,
        resourceType,
        resourceId,
        JSON.stringify(detailsJson || {}),
        ipAddress,
        userAgent
      ]
    );
  } catch (err) {
    console.warn('Failed to record admin audit log:', err && err.message ? err.message : err);
  }
}

