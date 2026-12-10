import crypto from 'crypto';
import {
  authorizeAdminRequest,
  getPostgresPool,
  getSupabaseServerClient,
  parseCookies,
  verifyCsrf,
  setAuthCookies,
  clearAuthCookies,
  recordAdminAuditLog
} from '../lib/supabase-backend.js';
import { createRateLimiter } from '../lib/security.js';

const authRateLimit = createRateLimiter({ windowMs: 10 * 60 * 1000, max: 10 });

function getClientIp(req) {
  const vercelIp = req.headers['x-vercel-forwarded-for'] || req.headers['x-real-ip'];
  if (typeof vercelIp === 'string' && vercelIp.trim()) {
    return vercelIp.split(',')[0].trim();
  }
  return (req.socket && req.socket.remoteAddress) || 'unknown';
}

export default async function handler(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cache-Control', 'no-store');

  const path = req.path || (req.url ? req.url.split('?')[0] : '');
  const method = req.method;
  const ip = getClientIp(req);
  const userAgent = req.headers['user-agent'] || '';

  if (typeof req.body === 'string') {
    try {
      req.body = JSON.parse(req.body);
    } catch {
      req.body = {};
    }
  }
  if (!req.body || typeof req.body !== 'object') {
    req.body = {};
  }

  // Enforce CSRF validation for mutating requests (POST) unless using API key header
  if (method === 'POST') {
    const rateCheck = authRateLimit(ip);
    if (!rateCheck.allowed) {
      res.setHeader('Retry-After', String(rateCheck.retryAfterSec));
      return res.status(429).json({ ok: false, error: 'Too many authentication requests. Please try again later.' });
    }

    if (!path.endsWith('/bootstrap') && !path.endsWith('/login') && !path.endsWith('/signup-invited')) {
      if (!verifyCsrf(req)) {
        return res.status(403).json({ ok: false, error: 'Invalid or missing CSRF token.' });
      }
    }
  }

  // 1. POST /api/auth/bootstrap (Secure one-time super_admin bootstrap)
  if (method === 'POST' && path.endsWith('/bootstrap')) {
    const pool = getPostgresPool();
    const supabase = getSupabaseServerClient();
    if (!pool || !supabase) {
      return res.status(503).json({ ok: false, error: 'Backend database or Supabase Auth is not configured.' });
    }

    try {
      const countRes = await pool.query('SELECT count(*)::int AS cnt FROM "admin_profiles"');
      const existingCount = Number(countRes.rows[0]?.cnt || 0);
      if (existingCount > 0) {
        return res.status(403).json({
          ok: false,
          error: 'Super Administrator account is already claimed. Public bootstrap is permanently locked.'
        });
      }

      const body = req.body || {};
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      const password = typeof body.password === 'string' ? body.password : '';
      const displayName = typeof body.displayName === 'string' ? body.displayName.trim() : '';

      if (!email || !password || password.length < 8 || !displayName) {
        return res.status(400).json({
          ok: false,
          error: 'Valid email, display name, and password (at least 8 characters) are required.'
        });
      }

      // Create user in Supabase Auth via Admin API
      const { data: createData, error: createErr } = await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { display_name: displayName }
      });

      if (createErr || !createData?.user?.id) {
        return res.status(400).json({
          ok: false,
          error: `Failed to create auth user: ${createErr?.message || 'Unknown error'}`
        });
      }

      const authUserId = createData.user.id;

      // Find super_admin role ID
      const roleRes = await pool.query('SELECT id FROM "admin_roles" WHERE slug = $1 LIMIT 1', ['super_admin']);
      if (!roleRes.rows.length) {
        return res.status(500).json({ ok: false, error: 'Super admin role definition not found in database.' });
      }
      const roleId = roleRes.rows[0].id;

      // Insert admin profile
      const profileRes = await pool.query(
        `INSERT INTO "admin_profiles" ("auth_user_id", "email", "display_name", "role_id", "is_active")
         VALUES ($1, $2, $3, $4, true)
         RETURNING "id", "email", "display_name", "is_active"`,
        [authUserId, email, displayName, roleId]
      );
      const profile = profileRes.rows[0];

      // Sign in user to obtain session token
      const { data: signInData, error: signInErr } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (signInErr || !signInData?.session?.access_token) {
        return res.status(500).json({ ok: false, error: 'Bootstrap completed but automatic sign-in failed.' });
      }

      const sessionToken = signInData.session.access_token;
      const csrfToken = crypto.randomBytes(32).toString('hex');
      setAuthCookies(res, sessionToken, csrfToken);

      await recordAdminAuditLog({
        adminProfileId: profile.id,
        authUserId,
        actorEmail: email,
        actorRole: 'super_admin',
        action: 'BOOTSTRAP_SUPER_ADMIN',
        resourceType: 'admin_profile',
        resourceId: profile.id,
        detailsJson: { email, displayName },
        ipAddress: ip,
        userAgent
      });

      return res.status(201).json({
        ok: true,
        admin: {
          profileId: profile.id,
          email: profile.email,
          displayName: profile.display_name,
          role: 'super_admin'
        },
        csrfToken
      });
    } catch (err) {
      console.error('Bootstrap failed:', err && err.message ? err.message : err);
      return res.status(500).json({ ok: false, error: err?.message || 'Internal server error during bootstrap.' });
    }
  }

  // 2. POST /api/auth/login
  if (method === 'POST' && path.endsWith('/login')) {
    const pool = getPostgresPool();
    const supabase = getSupabaseServerClient();
    if (!pool || !supabase) {
      return res.status(503).json({ ok: false, error: 'Backend database or Supabase Auth is not configured.' });
    }

    const body = req.body || {};
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !password) {
      return res.status(400).json({ ok: false, error: 'Email and password are required.' });
    }

    try {
      const { data: signInData, error: signInErr } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (signInErr || !signInData?.session?.access_token || !signInData?.user?.id) {
        await recordAdminAuditLog({
          actorEmail: email,
          action: 'ADMIN_LOGIN_FAILED',
          resourceType: 'auth',
          detailsJson: { error: signInErr?.message || 'Invalid credentials' },
          ipAddress: ip,
          userAgent
        });
        return res.status(401).json({ ok: false, error: 'Invalid email or password.' });
      }

      const authUserId = signInData.user.id;
      const profileRes = await pool.query(
        `SELECT ap."id", ap."email", ap."display_name", ap."is_active", ar."id" AS "role_id", ar."slug" AS "role_slug"
         FROM "admin_profiles" ap
         JOIN "admin_roles" ar ON ar."id" = ap."role_id"
         WHERE ap."auth_user_id" = $1
         LIMIT 1`,
        [authUserId]
      );

      if (!profileRes.rows.length || !profileRes.rows[0].is_active) {
        return res.status(403).json({ ok: false, error: 'Access denied. Administrator profile not found or disabled.' });
      }

      const profile = profileRes.rows[0];

      // Update last sign in
      await pool.query('UPDATE "admin_profiles" SET "last_sign_in_at" = NOW() WHERE "id" = $1', [profile.id]);

      const sessionToken = signInData.session.access_token;
      const csrfToken = crypto.randomBytes(32).toString('hex');
      setAuthCookies(res, sessionToken, csrfToken);

      await recordAdminAuditLog({
        adminProfileId: profile.id,
        authUserId,
        actorEmail: profile.email,
        actorRole: profile.role_slug,
        action: 'ADMIN_LOGIN_SUCCESS',
        resourceType: 'admin_profile',
        resourceId: profile.id,
        ipAddress: ip,
        userAgent
      });

      return res.json({
        ok: true,
        admin: {
          profileId: profile.id,
          email: profile.email,
          displayName: profile.display_name,
          role: profile.role_slug
        },
        csrfToken
      });
    } catch (err) {
      console.error('Login error:', err && err.message ? err.message : err);
      return res.status(500).json({ ok: false, error: err?.message || 'Internal server error during login.' });
    }
  }

  // 3. POST /api/auth/logout
  if (method === 'POST' && path.endsWith('/logout')) {
    const cookies = parseCookies(req.headers.cookie);
    const sessionToken = cookies['novaweb_session'];
    const supabase = getSupabaseServerClient();

    if (sessionToken && supabase) {
      try {
        await supabase.auth.signOut(sessionToken);
      } catch {
        // ignore sign out network/token errors
      }
    }

    clearAuthCookies(res);
    return res.json({ ok: true });
  }

  // 4. GET /api/auth/me
  if (method === 'GET' && path.endsWith('/me')) {
    const cookies = parseCookies(req.headers.cookie);
    const cookieToken = cookies['novaweb_session'];
    const authHeader = req.headers.authorization || '';
    const bearerMatch = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
    const token = cookieToken || (bearerMatch ? bearerMatch[1].trim() : '');

    if (!token) {
      return res.status(401).json({ ok: false, error: 'Unauthorized' });
    }

    // Temporarily inject token into header for authorizeAdminRequest
    const headers = { ...req.headers, authorization: `Bearer ${token}` };
    const authResult = await authorizeAdminRequest(headers);

    if (!authResult.authorized) {
      return res.status(authResult.status).json({ ok: false, error: authResult.error });
    }

    return res.json({
      ok: true,
      admin: authResult.admin
    });
  }

  // 5. POST /api/admin/invitations (Create invitation - requires admin.manage)
  if (method === 'POST' && path.endsWith('/invitations')) {
    const authResult = await authorizeAdminRequest(req.headers, { requiredPermission: 'admin.manage' });
    if (!authResult.authorized) {
      return res.status(authResult.status).json({ ok: false, error: authResult.error });
    }

    const pool = getPostgresPool();
    const body = req.body || {};
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const roleSlug = typeof body.roleSlug === 'string' ? body.roleSlug.trim() : '';

    if (!email || !['admin', 'editor', 'sales'].includes(roleSlug)) {
      return res.status(400).json({ ok: false, error: 'Valid email and valid roleSlug (admin, editor, sales) are required.' });
    }

    try {
      const roleRes = await pool.query('SELECT id FROM "admin_roles" WHERE slug = $1 LIMIT 1', [roleSlug]);
      if (!roleRes.rows.length) {
        return res.status(400).json({ ok: false, error: 'Specified role does not exist.' });
      }
      const roleId = roleRes.rows[0].id;
      const invitationToken = crypto.randomUUID().replace(/-/g, '') + crypto.randomBytes(16).toString('hex');
      const expiresAt = new Date(Date.now() + 7 * 24 * 3600 * 1000); // 7 days

      await pool.query(
        `INSERT INTO "admin_invitations" ("email", "token", "role_id", "expires_at", "created_by")
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT ("email") DO UPDATE SET "token" = $2, "role_id" = $3, "expires_at" = $4, "is_used" = false, "created_by" = $5`,
        [email, invitationToken, roleId, expiresAt, authResult.admin.profileId]
      );

      await recordAdminAuditLog({
        adminProfileId: authResult.admin.profileId,
        authUserId: authResult.admin.authUserId,
        actorEmail: authResult.admin.email,
        actorRole: authResult.admin.role,
        action: 'CREATE_ADMIN_INVITATION',
        resourceType: 'admin_invitation',
        detailsJson: { email, roleSlug, expiresAt },
        ipAddress: ip,
        userAgent
      });

      return res.status(201).json({
        ok: true,
        invitationToken,
        expiresAt: expiresAt.toISOString(),
        signupUrl: `/admin/signup?token=${invitationToken}`
      });
    } catch (err) {
      console.error('Create invitation error:', err && err.message ? err.message : err);
      return res.status(500).json({ ok: false, error: 'Internal server error while creating invitation.' });
    }
  }

  // 6. POST /api/auth/signup-invited (Claim invitation and sign up)
  if (method === 'POST' && path.endsWith('/signup-invited')) {
    const pool = getPostgresPool();
    const supabase = getSupabaseServerClient();
    if (!pool || !supabase) {
      return res.status(503).json({ ok: false, error: 'Backend database or Supabase Auth is not configured.' });
    }

    const body = req.body || {};
    const token = typeof body.invitationToken === 'string' ? body.invitationToken.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const displayName = typeof body.displayName === 'string' ? body.displayName.trim() : '';

    if (!token || !email || !password || password.length < 8 || !displayName) {
      return res.status(400).json({ ok: false, error: 'Valid invitation token, email, display name, and password (at least 8 chars) are required.' });
    }

    try {
      const invRes = await pool.query(
        `SELECT "id", "role_id", "email", "expires_at", "is_used"
         FROM "admin_invitations"
         WHERE "token" = $1 AND "is_used" = false
         LIMIT 1`,
        [token]
      );

      if (!invRes.rows.length) {
        return res.status(400).json({ ok: false, error: 'Invalid or already used invitation token.' });
      }

      const inv = invRes.rows[0];
      if (new Date(inv.expires_at) < new Date()) {
        return res.status(400).json({ ok: false, error: 'Invitation token has expired.' });
      }
      if (inv.email.toLowerCase() !== email) {
        return res.status(400).json({ ok: false, error: 'Email does not match the invitation.' });
      }

      // Create user in Supabase Auth
      const { data: createData, error: createErr } = await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { display_name: displayName }
      });

      if (createErr || !createData?.user?.id) {
        return res.status(400).json({ ok: false, error: `Failed to create auth user: ${createErr?.message || 'Unknown error'}` });
      }

      const authUserId = createData.user.id;

      // Insert admin profile
      const profileRes = await pool.query(
        `INSERT INTO "admin_profiles" ("auth_user_id", "email", "display_name", "role_id", "is_active")
         VALUES ($1, $2, $3, $4, true)
         RETURNING "id", "email", "display_name"`,
        [authUserId, email, displayName, inv.role_id]
      );
      const profile = profileRes.rows[0];

      // Mark invitation used
      await pool.query('UPDATE "admin_invitations" SET "is_used" = true WHERE "id" = $1', [inv.id]);

      // Sign in user
      const { data: signInData, error: signInErr } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (signInErr || !signInData?.session?.access_token) {
        return res.status(500).json({ ok: false, error: 'Account created but automatic sign-in failed.' });
      }

      const sessionToken = signInData.session.access_token;
      const csrfToken = crypto.randomBytes(32).toString('hex');
      setAuthCookies(res, sessionToken, csrfToken);

      await recordAdminAuditLog({
        adminProfileId: profile.id,
        authUserId,
        actorEmail: email,
        action: 'SIGNUP_VIA_INVITATION',
        resourceType: 'admin_profile',
        resourceId: profile.id,
        ipAddress: ip,
        userAgent
      });

      return res.status(201).json({
        ok: true,
        admin: {
          profileId: profile.id,
          email: profile.email,
          displayName: profile.display_name
        },
        csrfToken
      });
    } catch (err) {
      console.error('Signup invited error:', err && err.message ? err.message : err);
      return res.status(500).json({ ok: false, error: 'Internal server error during invited signup.' });
    }
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ ok: false, error: 'Method not allowed' });
}
