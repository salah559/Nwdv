import {
  authorizeAdminRequest,
  getPostgresPool,
  recordAdminAuditLog
} from '../lib/supabase-backend.js';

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

  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;
  // e.g. /api/admin/projects, /admin/projects, /projects, etc.
  const parts = pathname.split('/').filter(Boolean);
  const adminIdx = parts.indexOf('admin');
  const resourceIdx = adminIdx !== -1 ? adminIdx + 1 : (parts[0] === 'api' ? 1 : 0);
  const resource = parts[resourceIdx] || '';
  const resourceId = parts[resourceIdx + 1] || null;

  // Determine required permission based on resource and method
  let requiredPermission = 'content.manage';
  if (resource === 'inquiries' || resource === 'leads') {
    requiredPermission = req.method === 'GET' ? 'leads.read' : 'leads.manage';
  } else if (resource === 'admin-users' || resource === 'invitations' || resource === 'audit-logs') {
    requiredPermission = 'admin.manage';
  } else if (resource === 'settings' || resource === 'pricing') {
    requiredPermission = req.method === 'GET' ? 'content.read' : 'settings.manage';
  } else {
    requiredPermission = req.method === 'GET' ? 'content.read' : 'content.manage';
  }

  const authResult = await authorizeAdminRequest(req.headers, { requiredPermission });
  if (!authResult.authorized) {
    return res.status(authResult.status).json({ ok: false, error: authResult.error });
  }

  const pool = getPostgresPool();
  if (!pool) {
    return res.status(503).json({ ok: false, error: 'Database pool not available.' });
  }

  const ip = getClientIp(req);
  const userAgent = req.headers['user-agent'] || '';

  try {
    // 1. PROJECTS
    if (resource === 'projects') {
      if (req.method === 'GET') {
        const { rows } = await pool.query('SELECT * FROM "projects" ORDER BY "created_at" DESC');
        return res.json({ ok: true, data: rows });
      }
      if (req.method === 'POST') {
        const b = req.body || {};
        const { rows } = await pool.query(
          `INSERT INTO "projects" ("slug", "category_id", "client_name", "status", "cover_image_url", "completion_date", "featured", "display_order")
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
          [b.slug, b.categoryId || null, b.clientName, b.status || 'draft', b.coverImageUrl || '', b.completionDate || null, Boolean(b.featured), Number(b.displayOrder || 0)]
        );
        await recordAdminAuditLog({
          adminProfileId: authResult.admin.profileId,
          authUserId: authResult.admin.authUserId,
          actorEmail: authResult.admin.email,
          actorRole: authResult.admin.role,
          action: 'CREATE_PROJECT',
          resourceType: 'project',
          resourceId: rows[0].id,
          detailsJson: b,
          ipAddress: ip,
          userAgent
        });
        return res.status(201).json({ ok: true, data: rows[0] });
      }
      if (req.method === 'PUT' && resourceId) {
        const b = req.body || {};
        const { rows } = await pool.query(
          `UPDATE "projects" SET "slug"=$1, "category_id"=$2, "client_name"=$3, "status"=$4, "cover_image_url"=$5, "completion_date"=$6, "featured"=$7, "display_order"=$8, "updated_at" = NOW()
           WHERE "id"=$9 RETURNING *`,
          [b.slug, b.categoryId || null, b.clientName, b.status, b.coverImageUrl || '', b.completionDate || null, Boolean(b.featured), Number(b.displayOrder || 0), resourceId]
        );
        await recordAdminAuditLog({
          adminProfileId: authResult.admin.profileId,
          authUserId: authResult.admin.authUserId,
          actorEmail: authResult.admin.email,
          actorRole: authResult.admin.role,
          action: 'UPDATE_PROJECT',
          resourceType: 'project',
          resourceId,
          detailsJson: b,
          ipAddress: ip,
          userAgent
        });
        return res.json({ ok: true, data: rows[0] });
      }
      if (req.method === 'DELETE' && resourceId) {
        await pool.query('DELETE FROM "projects" WHERE "id" = $1', [resourceId]);
        await recordAdminAuditLog({
          adminProfileId: authResult.admin.profileId,
          authUserId: authResult.admin.authUserId,
          actorEmail: authResult.admin.email,
          actorRole: authResult.admin.role,
          action: 'DELETE_PROJECT',
          resourceType: 'project',
          resourceId,
          ipAddress: ip,
          userAgent
        });
        return res.json({ ok: true });
      }
    }

    // 2. ARTICLES (Blog)
    if (resource === 'articles') {
      if (req.method === 'GET') {
        const { rows } = await pool.query('SELECT * FROM "articles" ORDER BY "published_at" DESC NULLS LAST, "created_at" DESC');
        return res.json({ ok: true, data: rows });
      }
      if (req.method === 'POST') {
        const b = req.body || {};
        const { rows } = await pool.query(
          `INSERT INTO "articles" ("slug", "title", "excerpt", "content", "cover_image_url", "status", "author_name", "published_at")
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
          [b.slug, b.title, b.excerpt || '', b.content || '', b.coverImageUrl || '', b.status || 'draft', b.authorName || 'NovaWeb', b.status === 'published' ? new Date() : null]
        );
        await recordAdminAuditLog({
          adminProfileId: authResult.admin.profileId,
          authUserId: authResult.admin.authUserId,
          actorEmail: authResult.admin.email,
          actorRole: authResult.admin.role,
          action: 'CREATE_ARTICLE',
          resourceType: 'article',
          resourceId: rows[0].id,
          detailsJson: b,
          ipAddress: ip,
          userAgent
        });
        return res.status(201).json({ ok: true, data: rows[0] });
      }
      if (req.method === 'PUT' && resourceId) {
        const b = req.body || {};
        const { rows } = await pool.query(
          `UPDATE "articles" SET "slug"=$1, "title"=$2, "excerpt"=$3, "content"=$4, "cover_image_url"=$5, "status"=$6, "author_name"=$7, "updated_at"=NOW()
           WHERE "id"=$8 RETURNING *`,
          [b.slug, b.title, b.excerpt || '', b.content || '', b.coverImageUrl || '', b.status, b.authorName || 'NovaWeb', resourceId]
        );
        await recordAdminAuditLog({
          adminProfileId: authResult.admin.profileId,
          authUserId: authResult.admin.authUserId,
          actorEmail: authResult.admin.email,
          actorRole: authResult.admin.role,
          action: 'UPDATE_ARTICLE',
          resourceType: 'article',
          resourceId,
          detailsJson: b,
          ipAddress: ip,
          userAgent
        });
        return res.json({ ok: true, data: rows[0] });
      }
      if (req.method === 'DELETE' && resourceId) {
        await pool.query('DELETE FROM "articles" WHERE "id" = $1', [resourceId]);
        await recordAdminAuditLog({
          adminProfileId: authResult.admin.profileId,
          authUserId: authResult.admin.authUserId,
          actorEmail: authResult.admin.email,
          actorRole: authResult.admin.role,
          action: 'DELETE_ARTICLE',
          resourceType: 'article',
          resourceId,
          ipAddress: ip,
          userAgent
        });
        return res.json({ ok: true });
      }
    }

    // 3. SERVICES
    if (resource === 'services') {
      if (req.method === 'GET') {
        const { rows } = await pool.query('SELECT * FROM "services" ORDER BY "display_order" ASC');
        return res.json({ ok: true, data: rows });
      }
      if (req.method === 'POST') {
        const b = req.body || {};
        const { rows } = await pool.query(
          `INSERT INTO "services" ("slug", "title", "short_description", "full_description", "icon_name", "starting_price", "is_published", "display_order")
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
          [b.slug, b.title, b.shortDescription || '', b.fullDescription || '', b.iconName || 'code', Number(b.startingPrice || 0), Boolean(b.isPublished), Number(b.displayOrder || 0)]
        );
        return res.status(201).json({ ok: true, data: rows[0] });
      }
      if (req.method === 'PUT' && resourceId) {
        const b = req.body || {};
        const { rows } = await pool.query(
          `UPDATE "services" SET "slug"=$1, "title"=$2, "short_description"=$3, "full_description"=$4, "icon_name"=$5, "starting_price"=$6, "is_published"=$7, "display_order"=$8, "updated_at"=NOW()
           WHERE "id"=$9 RETURNING *`,
          [b.slug, b.title, b.shortDescription || '', b.fullDescription || '', b.iconName || 'code', Number(b.startingPrice || 0), Boolean(b.isPublished), Number(b.displayOrder || 0), resourceId]
        );
        return res.json({ ok: true, data: rows[0] });
      }
      if (req.method === 'DELETE' && resourceId) {
        await pool.query('DELETE FROM "services" WHERE "id" = $1', [resourceId]);
        return res.json({ ok: true });
      }
    }

    // 4. TESTIMONIALS
    if (resource === 'testimonials') {
      if (req.method === 'GET') {
        const { rows } = await pool.query('SELECT * FROM "testimonials" ORDER BY "display_order" ASC');
        return res.json({ ok: true, data: rows });
      }
      if (req.method === 'POST') {
        const b = req.body || {};
        const { rows } = await pool.query(
          `INSERT INTO "testimonials" ("client_name", "company", "quote", "project_type", "rating", "is_published", "display_order")
           VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
          [b.clientName, b.company || '', b.quote, b.projectType || '', Number(b.rating || 5), Boolean(b.isPublished), Number(b.displayOrder || 0)]
        );
        return res.status(201).json({ ok: true, data: rows[0] });
      }
      if (req.method === 'PUT' && resourceId) {
        const b = req.body || {};
        const { rows } = await pool.query(
          `UPDATE "testimonials" SET "client_name"=$1, "company"=$2, "quote"=$3, "project_type"=$4, "rating"=$5, "is_published"=$6, "display_order"=$7
           WHERE "id"=$8 RETURNING *`,
          [b.clientName, b.company || '', b.quote, b.projectType || '', Number(b.rating || 5), Boolean(b.isPublished), Number(b.displayOrder || 0), resourceId]
        );
        return res.json({ ok: true, data: rows[0] });
      }
      if (req.method === 'DELETE' && resourceId) {
        await pool.query('DELETE FROM "testimonials" WHERE "id" = $1', [resourceId]);
        return res.json({ ok: true });
      }
    }

    // 5. TEAM
    if (resource === 'team') {
      if (req.method === 'GET') {
        const { rows } = await pool.query('SELECT * FROM "team_members" ORDER BY "display_order" ASC');
        return res.json({ ok: true, data: rows });
      }
      if (req.method === 'POST') {
        const b = req.body || {};
        const { rows } = await pool.query(
          `INSERT INTO "team_members" ("name", "role", "bio", "avatar_url", "display_order") VALUES ($1, $2, $3, $4, $5) RETURNING *`,
          [b.name, b.role, b.bio || '', b.avatarUrl || '', Number(b.displayOrder || 0)]
        );
        return res.status(201).json({ ok: true, data: rows[0] });
      }
      if (req.method === 'PUT' && resourceId) {
        const b = req.body || {};
        const { rows } = await pool.query(
          `UPDATE "team_members" SET "name"=$1, "role"=$2, "bio"=$3, "avatar_url"=$4, "display_order"=$5 WHERE "id"=$6 RETURNING *`,
          [b.name, b.role, b.bio || '', b.avatarUrl || '', Number(b.displayOrder || 0), resourceId]
        );
        return res.json({ ok: true, data: rows[0] });
      }
      if (req.method === 'DELETE' && resourceId) {
        await pool.query('DELETE FROM "team_members" WHERE "id" = $1', [resourceId]);
        return res.json({ ok: true });
      }
    }

    // 6. LEADS / INQUIRIES
    if (resource === 'inquiries' || resource === 'leads') {
      if (req.method === 'GET') {
        const { rows } = await pool.query('SELECT * FROM "inquiries" ORDER BY "received_at" DESC LIMIT 500');
        return res.json({ ok: true, data: rows });
      }
      if (req.method === 'PUT' && resourceId) {
        const b = req.body || {};
        const { rows } = await pool.query(
          `UPDATE "inquiries" SET "status" = COALESCE($1, "status"), "internal_notes" = COALESCE($2, "internal_notes") WHERE "id" = $3 RETURNING *`,
          [b.status || null, b.internalNotes || null, resourceId]
        );
        await recordAdminAuditLog({
          adminProfileId: authResult.admin.profileId,
          authUserId: authResult.admin.authUserId,
          actorEmail: authResult.admin.email,
          actorRole: authResult.admin.role,
          action: 'UPDATE_INQUIRY',
          resourceType: 'inquiry',
          resourceId,
          detailsJson: b,
          ipAddress: ip,
          userAgent
        });
        return res.json({ ok: true, data: rows[0] });
      }
      if (req.method === 'DELETE' && resourceId) {
        await pool.query('DELETE FROM "inquiries" WHERE "id" = $1', [resourceId]);
        return res.json({ ok: true });
      }
    }

    // 7. PRICING CONFIG
    if (resource === 'pricing') {
      if (req.method === 'GET') {
        const tiers = await pool.query('SELECT * FROM "pricing_tiers" ORDER BY "display_order" ASC');
        const addons = await pool.query('SELECT * FROM "pricing_addons" ORDER BY "display_order" ASC');
        return res.json({ ok: true, data: { tiers: tiers.rows, addons: addons.rows } });
      }
      if (req.method === 'PUT' && resourceId === 'tier' && req.body?.id) {
        const b = req.body;
        const { rows } = await pool.query(
          `UPDATE "pricing_tiers" SET "base_price_dzd" = $1, "name" = $2, "description" = $3 WHERE "id" = $4 RETURNING *`,
          [Number(b.basePriceDzd), b.name, b.description || '', b.id]
        );
        return res.json({ ok: true, data: rows[0] });
      }
    }

    // 8. MEDIA LIBRARY
    if (resource === 'media') {
      if (req.method === 'GET') {
        const { rows } = await pool.query('SELECT * FROM "media_library" ORDER BY "created_at" DESC');
        return res.json({ ok: true, data: rows });
      }
      if (req.method === 'POST') {
        const b = req.body || {};
        const { rows } = await pool.query(
          `INSERT INTO "media_library" ("filename", "original_name", "mime_type", "size_bytes", "storage_path", "public_url", "uploaded_by")
           VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
          [b.filename, b.originalName, b.mimeType || 'image/jpeg', Number(b.sizeBytes || 0), b.storagePath || '', b.publicUrl || '', authResult.admin.profileId]
        );
        return res.status(201).json({ ok: true, data: rows[0] });
      }
      if (req.method === 'DELETE' && resourceId) {
        await pool.query('DELETE FROM "media_library" WHERE "id" = $1', [resourceId]);
        return res.json({ ok: true });
      }
    }

    // 9. SETTINGS & SEO
    if (resource === 'settings') {
      if (req.method === 'GET') {
        const { rows } = await pool.query('SELECT * FROM "site_settings"');
        return res.json({ ok: true, data: rows });
      }
      if (req.method === 'PUT') {
        const b = req.body || {};
        for (const [key, value] of Object.entries(b)) {
          await pool.query(
            `INSERT INTO "site_settings" ("key", "value", "description") VALUES ($1, $2, '')
             ON CONFLICT ("key") DO UPDATE SET "value" = $2, "updated_at" = NOW()`,
            [key, typeof value === 'string' ? value : JSON.stringify(value)]
          );
        }
        return res.json({ ok: true });
      }
    }

    // 10. ADMIN USERS & AUDIT LOGS
    if (resource === 'audit-logs') {
      if (req.method === 'GET') {
        const { rows } = await pool.query('SELECT * FROM "admin_activity_logs" ORDER BY "created_at" DESC LIMIT 200');
        return res.json({ ok: true, data: rows });
      }
    }
    if (resource === 'admin-users') {
      if (req.method === 'GET') {
        const { rows } = await pool.query(
          `SELECT ap.*, ar."slug" AS "role_slug", ar."name" AS "role_name" FROM "admin_profiles" ap JOIN "admin_roles" ar ON ar."id" = ap."role_id" ORDER BY ap."created_at" DESC`
        );
        return res.json({ ok: true, data: rows });
      }
    }

    return res.status(404).json({ ok: false, error: 'Admin endpoint not found.' });
  } catch (err) {
    console.error(`Admin API error [${resource}]:`, err && err.message ? err.message : err);
    return res.status(500).json({ ok: false, error: 'Internal server error in admin module.' });
  }
}
