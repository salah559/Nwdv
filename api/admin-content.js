import crypto from 'crypto';
import {
  authorizeAdminRequest,
  getPostgresPool,
  recordAdminAuditLog,
  verifyCsrf
} from '../lib/supabase-backend.js';

function getClientIp(req) {
  const vercelIp = req.headers['x-vercel-forwarded-for'] || req.headers['x-real-ip'];
  if (typeof vercelIp === 'string' && vercelIp.trim()) {
    return vercelIp.split(',')[0].trim();
  }
  return (req.socket && req.socket.remoteAddress) || 'unknown';
}

function slugify(value, prefix = 'item') {
  const base = String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return base || `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

const VALID_PROJECT_STATUSES = new Set(['draft', 'published', 'archived']);
const VALID_BLOG_STATUSES = new Set(['draft', 'published', 'scheduled']);
const VALID_SERVICE_STATUSES = new Set(['draft', 'published', 'archived']);
const VALID_LEAD_STATUSES = new Set([
  'new',
  'contacted',
  'qualified',
  'proposal_sent',
  'won',
  'lost',
  'archived'
]);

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
  const parts = pathname.split('/').filter(Boolean);
  const adminIdx = parts.indexOf('admin');
  const resourceIdx = adminIdx !== -1 ? adminIdx + 1 : (parts[0] === 'api' ? 1 : 0);
  const resource = parts[resourceIdx] || '';
  const resourceId = parts[resourceIdx + 1] || null;

  const isMutating = !['GET', 'HEAD', 'OPTIONS'].includes(req.method);
  if (isMutating && !verifyCsrf(req)) {
    return res.status(403).json({ ok: false, error: 'Invalid or missing CSRF token.' });
  }

  // Map routes to real seeded RBAC permission keys (null = any active admin profile)
  let requiredPermission = null;
  if (resource === 'inquiries' || resource === 'leads') {
    requiredPermission = isMutating ? 'leads.write' : 'leads.read';
  } else if (resource === 'admin-users' || resource === 'invitations') {
    requiredPermission = 'admin.manage';
  } else if (resource === 'audit-logs') {
    requiredPermission = 'audit.read';
  } else if (resource === 'settings') {
    requiredPermission = 'settings.write';
  } else if (resource === 'pricing' && isMutating) {
    requiredPermission = 'pricing.write';
  } else if (resource === 'projects' && isMutating) {
    requiredPermission = 'projects.write';
  } else if (resource === 'articles' && isMutating) {
    requiredPermission = 'blog.write';
  } else if (resource === 'services' && isMutating) {
    requiredPermission = 'services.write';
  } else if ((resource === 'testimonials' || resource === 'team') && isMutating) {
    requiredPermission = 'content.write';
  } else if (resource === 'media' && isMutating) {
    requiredPermission = 'media.write';
  }

  const authResult = await authorizeAdminRequest(req.headers, { requiredPermission });
  if (!authResult.authorized) {
    return res.status(authResult.status).json({ ok: false, error: authResult.error });
  }

  const pool = getPostgresPool();
  if (!pool) {
    return res.status(503).json({ ok: false, error: 'Database pool not available.' });
  }

  const actor = authResult.admin || {};
  const ip = getClientIp(req);
  const userAgent = req.headers['user-agent'] || '';

  try {
    // 1. PROJECTS (projects + project_categories + project_translations + project_media)
    if (resource === 'projects') {
      if (req.method === 'GET') {
        const { rows } = await pool.query(
          `SELECT p."id", p."slug", p."category_id", pc."slug" AS "category_slug",
                  p."client_name", p."status", p."featured", p."sort_order" AS "display_order",
                  p."live_url", p."created_at", p."updated_at",
                  COALESCE(pt."title", p."client_name") AS "title",
                  COALESCE(pt."summary", '') AS "summary",
                  COALESCE(pm."public_url", '') AS "cover_image_url"
           FROM "projects" p
           LEFT JOIN "project_categories" pc ON pc."id" = p."category_id"
           LEFT JOIN "project_translations" pt ON pt."project_id" = p."id" AND pt."lang" = 'en'
           LEFT JOIN "project_media" pm ON pm."project_id" = p."id" AND pm."media_role" = 'cover' AND pm."sort_order" = 1
           ORDER BY p."sort_order" ASC, p."created_at" DESC`
        );
        return res.json({ ok: true, data: rows });
      }
      if (req.method === 'POST') {
        const b = req.body || {};
        const clientName = String(b.clientName || b.client_name || '').trim();
        const slug = slugify(b.slug || clientName, 'project');
        if (!clientName) {
          return res.status(400).json({ ok: false, error: 'Client name is required.' });
        }
        const status = VALID_PROJECT_STATUSES.has(b.status) ? b.status : 'draft';

        let categoryId = b.categoryId || b.category_id || null;
        if (!categoryId) {
          const catRes = await pool.query(
            'SELECT "id" FROM "project_categories" ORDER BY "sort_order" ASC LIMIT 1'
          );
          if (catRes.rows.length) {
            categoryId = catRes.rows[0].id;
          } else {
            const insCat = await pool.query(
              `INSERT INTO "project_categories" ("slug", "name_en", "name_fr", "name_ar", "sort_order")
               VALUES ('website', 'Website & Digital Presence', 'Site web & Présence digitale', 'موقع ويب وحضور رقمي', 1)
               RETURNING "id"`
            );
            categoryId = insCat.rows[0].id;
          }
        }

        const { rows } = await pool.query(
          `INSERT INTO "projects" (
            "slug", "category_id", "client_name", "status", "featured",
            "sort_order", "live_url", "updated_by", "published_at"
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
          RETURNING *`,
          [
            slug,
            categoryId,
            clientName,
            status,
            Boolean(b.featured),
            Number(b.displayOrder ?? b.display_order ?? 0),
            b.liveUrl || b.live_url || null,
            actor.profileId || null,
            status === 'published' ? new Date() : null
          ]
        );
        const created = rows[0];

        await pool.query(
          `INSERT INTO "project_translations" ("project_id", "lang", "title", "summary")
           VALUES ($1, 'en', $2, $3)
           ON CONFLICT ("project_id", "lang") DO UPDATE SET "title" = $2, "summary" = $3, "updated_at" = NOW()`,
          [created.id, String(b.title || clientName).trim(), String(b.summary || '').trim()]
        );

        const coverUrl = String(b.coverImageUrl || b.cover_image_url || '').trim();
        if (coverUrl) {
          await pool.query(
            `INSERT INTO "project_media" ("project_id", "media_role", "public_url", "sort_order")
             VALUES ($1, 'cover', $2, 1)
             ON CONFLICT ("project_id", "media_role", "sort_order") DO UPDATE SET "public_url" = $2, "updated_at" = NOW()`,
            [created.id, coverUrl]
          );
        }

        await recordAdminAuditLog({
          adminProfileId: actor.profileId || null,
          authUserId: actor.authUserId || null,
          actorEmail: actor.email || 'api_key',
          actorRole: actor.role || 'admin_key',
          action: 'CREATE_PROJECT',
          resourceType: 'project',
          resourceId: created.id,
          detailsJson: b,
          ipAddress: ip,
          userAgent
        });
        return res.status(201).json({ ok: true, data: created });
      }
      if (req.method === 'PUT' && resourceId) {
        const b = req.body || {};
        const clientName = String(b.clientName || b.client_name || '').trim();
        const slug = slugify(b.slug || clientName, 'project');
        if (!clientName) {
          return res.status(400).json({ ok: false, error: 'Client name is required.' });
        }
        const status = VALID_PROJECT_STATUSES.has(b.status) ? b.status : 'draft';

        const { rows } = await pool.query(
          `UPDATE "projects"
           SET "slug" = $1,
               "category_id" = COALESCE($2, "category_id"),
               "client_name" = $3,
               "status" = $4,
               "featured" = $5,
               "sort_order" = $6,
               "live_url" = COALESCE($7, "live_url"),
               "updated_by" = $8,
               "updated_at" = NOW()
           WHERE "id" = $9
           RETURNING *`,
          [
            slug,
            b.categoryId || b.category_id || null,
            clientName,
            status,
            Boolean(b.featured),
            Number(b.displayOrder ?? b.display_order ?? 0),
            b.liveUrl ?? b.live_url ?? null,
            actor.profileId || null,
            resourceId
          ]
        );
        if (!rows.length) {
          return res.status(404).json({ ok: false, error: 'Project not found.' });
        }

        if (b.title || b.summary !== undefined) {
          await pool.query(
            `INSERT INTO "project_translations" ("project_id", "lang", "title", "summary")
             VALUES ($1, 'en', $2, $3)
             ON CONFLICT ("project_id", "lang") DO UPDATE SET "title" = $2, "summary" = $3, "updated_at" = NOW()`,
            [resourceId, String(b.title || clientName).trim(), String(b.summary || '').trim()]
          );
        }

        const coverUrl = String(b.coverImageUrl ?? b.cover_image_url ?? '').trim();
        if (coverUrl) {
          await pool.query(
            `INSERT INTO "project_media" ("project_id", "media_role", "public_url", "sort_order")
             VALUES ($1, 'cover', $2, 1)
             ON CONFLICT ("project_id", "media_role", "sort_order") DO UPDATE SET "public_url" = $2, "updated_at" = NOW()`,
            [resourceId, coverUrl]
          );
        }

        await recordAdminAuditLog({
          adminProfileId: actor.profileId || null,
          authUserId: actor.authUserId || null,
          actorEmail: actor.email || 'api_key',
          actorRole: actor.role || 'admin_key',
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
          adminProfileId: actor.profileId || null,
          authUserId: actor.authUserId || null,
          actorEmail: actor.email || 'api_key',
          actorRole: actor.role || 'admin_key',
          action: 'DELETE_PROJECT',
          resourceType: 'project',
          resourceId,
          ipAddress: ip,
          userAgent
        });
        return res.json({ ok: true });
      }
    }

    // 2. ARTICLES (blog_posts + blog_post_translations)
    if (resource === 'articles') {
      if (req.method === 'GET') {
        const { rows } = await pool.query(
          `SELECT bp."id", bp."slug",
                  COALESCE(bpt."title", bp."slug") AS "title",
                  COALESCE(bpt."excerpt", '') AS "excerpt",
                  COALESCE(bpt."content_html", '') AS "content",
                  COALESCE(bpt."category", 'Insights') AS "category",
                  COALESCE(bpt."status", 'draft') AS "status",
                  COALESCE(bpt."author_label", bp."author_default") AS "author_name",
                  bp."cover_image_url",
                  bp."published_date",
                  bpt."published_at",
                  bp."created_at"
           FROM "blog_posts" bp
           LEFT JOIN "blog_post_translations" bpt ON bpt."post_id" = bp."id" AND bpt."lang" = 'en'
           ORDER BY bp."published_date" DESC, bp."created_at" DESC`
        );
        return res.json({ ok: true, data: rows });
      }
      if (req.method === 'POST') {
        const b = req.body || {};
        const title = String(b.title || '').trim();
        const slug = slugify(b.slug || title, 'article');
        if (!title) {
          return res.status(400).json({ ok: false, error: 'Article title is required.' });
        }
        const status = VALID_BLOG_STATUSES.has(b.status) ? b.status : 'draft';
        const authorName = String(b.authorName || b.author_name || 'NovaWeb').trim();
        const todayIso = new Date().toISOString().slice(0, 10);

        const { rows } = await pool.query(
          `INSERT INTO "blog_posts" ("slug", "author_profile_id", "author_default", "cover_image_url", "published_date")
           VALUES ($1, $2, $3, $4, $5)
           RETURNING *`,
          [slug, actor.profileId || null, authorName, b.coverImageUrl || b.cover_image_url || null, todayIso]
        );
        const post = rows[0];

        await pool.query(
          `INSERT INTO "blog_post_translations" (
            "post_id", "lang", "status", "title", "excerpt", "content_html",
            "category", "date_label", "author_label", "read_time", "published_at"
          ) VALUES ($1, 'en', $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [
            post.id,
            status,
            title,
            String(b.excerpt || '').trim(),
            String(b.content || b.contentHtml || '').trim(),
            String(b.category || 'Insights').trim(),
            todayIso,
            authorName,
            String(b.readTime || '4 min read').trim(),
            status === 'published' ? new Date() : null
          ]
        );

        await recordAdminAuditLog({
          adminProfileId: actor.profileId || null,
          authUserId: actor.authUserId || null,
          actorEmail: actor.email || 'api_key',
          actorRole: actor.role || 'admin_key',
          action: 'CREATE_ARTICLE',
          resourceType: 'article',
          resourceId: post.id,
          detailsJson: b,
          ipAddress: ip,
          userAgent
        });
        return res.status(201).json({ ok: true, data: { ...post, title, status, author_name: authorName } });
      }
      if (req.method === 'PUT' && resourceId) {
        const b = req.body || {};
        const title = String(b.title || '').trim();
        const slug = slugify(b.slug || title, 'article');
        if (!title) {
          return res.status(400).json({ ok: false, error: 'Article title is required.' });
        }
        const status = VALID_BLOG_STATUSES.has(b.status) ? b.status : 'draft';
        const authorName = String(b.authorName || b.author_name || 'NovaWeb').trim();

        const { rows } = await pool.query(
          `UPDATE "blog_posts"
           SET "slug" = $1, "author_default" = $2, "cover_image_url" = COALESCE($3, "cover_image_url"), "updated_at" = NOW()
           WHERE "id" = $4
           RETURNING *`,
          [slug, authorName, b.coverImageUrl ?? b.cover_image_url ?? null, resourceId]
        );
        if (!rows.length) {
          return res.status(404).json({ ok: false, error: 'Article not found.' });
        }

        const todayIso = rows[0].published_date || new Date().toISOString().slice(0, 10);
        await pool.query(
          `INSERT INTO "blog_post_translations" (
            "post_id", "lang", "status", "title", "excerpt", "content_html",
            "category", "date_label", "author_label", "read_time", "published_at"
          ) VALUES ($1, 'en', $2, $3, $4, $5, $6, $7, $8, '4 min read', $9)
          ON CONFLICT ("post_id", "lang") DO UPDATE SET
            "status" = $2,
            "title" = $3,
            "excerpt" = $4,
            "content_html" = $5,
            "author_label" = $8,
            "published_at" = COALESCE("blog_post_translations"."published_at", $9),
            "updated_at" = NOW()`,
          [
            resourceId,
            status,
            title,
            String(b.excerpt || '').trim(),
            String(b.content || b.contentHtml || '').trim(),
            String(b.category || 'Insights').trim(),
            todayIso,
            authorName,
            status === 'published' ? new Date() : null
          ]
        );

        await recordAdminAuditLog({
          adminProfileId: actor.profileId || null,
          authUserId: actor.authUserId || null,
          actorEmail: actor.email || 'api_key',
          actorRole: actor.role || 'admin_key',
          action: 'UPDATE_ARTICLE',
          resourceType: 'article',
          resourceId,
          detailsJson: b,
          ipAddress: ip,
          userAgent
        });
        return res.json({ ok: true, data: { ...rows[0], title, status, author_name: authorName } });
      }
      if (req.method === 'DELETE' && resourceId) {
        await pool.query('DELETE FROM "blog_posts" WHERE "id" = $1', [resourceId]);
        await recordAdminAuditLog({
          adminProfileId: actor.profileId || null,
          authUserId: actor.authUserId || null,
          actorEmail: actor.email || 'api_key',
          actorRole: actor.role || 'admin_key',
          action: 'DELETE_ARTICLE',
          resourceType: 'article',
          resourceId,
          ipAddress: ip,
          userAgent
        });
        return res.json({ ok: true });
      }
    }

    // 3. SERVICES (services table with translations JSONB)
    if (resource === 'services') {
      if (req.method === 'GET') {
        const { rows } = await pool.query(
          `SELECT "id", "slug", "number_label", "status",
                  "sort_order" AS "display_order",
                  "base_price_dzd" AS "starting_price",
                  ("status" = 'published') AS "is_published",
                  COALESCE("translations"->'name'->>'en', "translations"->'en'->>'title', "slug") AS "title",
                  COALESCE("translations"->'lead'->>'en', "translations"->'en'->>'shortDescription', '') AS "short_description",
                  "translations", "created_at", "updated_at"
           FROM "services"
           ORDER BY "sort_order" ASC, "created_at" ASC`
        );
        return res.json({ ok: true, data: rows });
      }
      if (req.method === 'POST') {
        const b = req.body || {};
        const title = String(b.title || '').trim();
        const slug = slugify(b.slug || title, 'service');
        if (!title) {
          return res.status(400).json({ ok: false, error: 'Service title is required.' });
        }
        const status = VALID_SERVICE_STATUSES.has(b.status)
          ? b.status
          : (b.isPublished === false || b.is_published === false ? 'draft' : 'published');
        const countRes = await pool.query('SELECT count(*)::int AS cnt FROM "services"');
        const numLabel = String(b.numberLabel || countRes.rows[0].cnt + 1).padStart(2, '0');
        const translations = {
          name: { en: title, fr: title, ar: title },
          lead: {
            en: String(b.shortDescription || b.short_description || ''),
            fr: String(b.shortDescription || b.short_description || ''),
            ar: String(b.shortDescription || b.short_description || '')
          },
          overview: {
            en: String(b.fullDescription || b.full_description || ''),
            fr: String(b.fullDescription || b.full_description || ''),
            ar: String(b.fullDescription || b.full_description || '')
          }
        };

        const { rows } = await pool.query(
          `INSERT INTO "services" ("slug", "number_label", "status", "sort_order", "base_price_dzd", "translations")
           VALUES ($1, $2, $3, $4, $5, $6::jsonb)
           RETURNING *`,
          [
            slug,
            numLabel,
            status,
            Number(b.displayOrder ?? b.display_order ?? 0),
            b.startingPrice !== undefined ? Number(b.startingPrice) : (b.starting_price !== undefined ? Number(b.starting_price) : null),
            JSON.stringify(translations)
          ]
        );
        return res.status(201).json({ ok: true, data: rows[0] });
      }
      if (req.method === 'PUT' && resourceId) {
        const b = req.body || {};
        const title = String(b.title || '').trim();
        const slug = slugify(b.slug || title, 'service');
        if (!title) {
          return res.status(400).json({ ok: false, error: 'Service title is required.' });
        }

        const existingRes = await pool.query('SELECT "translations" FROM "services" WHERE "id" = $1 LIMIT 1', [resourceId]);
        if (!existingRes.rows.length) {
          return res.status(404).json({ ok: false, error: 'Service not found.' });
        }
        const curTr = existingRes.rows[0].translations && typeof existingRes.rows[0].translations === 'object'
          ? { ...existingRes.rows[0].translations }
          : {};
        curTr.name = { ...(curTr.name || {}), en: title };
        if (b.shortDescription !== undefined || b.short_description !== undefined) {
          curTr.lead = { ...(curTr.lead || {}), en: String(b.shortDescription ?? b.short_description ?? '') };
        }
        if (b.fullDescription !== undefined || b.full_description !== undefined) {
          curTr.overview = { ...(curTr.overview || {}), en: String(b.fullDescription ?? b.full_description ?? '') };
        }

        const status = VALID_SERVICE_STATUSES.has(b.status)
          ? b.status
          : (b.isPublished === false || b.is_published === false ? 'draft' : 'published');

        const { rows } = await pool.query(
          `UPDATE "services"
           SET "slug" = $1, "status" = $2, "sort_order" = $3, "base_price_dzd" = $4,
               "translations" = $5::jsonb, "updated_at" = NOW()
           WHERE "id" = $6
           RETURNING *`,
          [
            slug,
            status,
            Number(b.displayOrder ?? b.display_order ?? 0),
            b.startingPrice !== undefined ? Number(b.startingPrice) : (b.starting_price !== undefined ? Number(b.starting_price) : null),
            JSON.stringify(curTr),
            resourceId
          ]
        );
        return res.json({ ok: true, data: rows[0] });
      }
      if (req.method === 'DELETE' && resourceId) {
        await pool.query('DELETE FROM "services" WHERE "id" = $1', [resourceId]);
        return res.json({ ok: true });
      }
    }

    // 4. TESTIMONIALS (testimonials table)
    if (resource === 'testimonials') {
      if (req.method === 'GET') {
        const { rows } = await pool.query(
          `SELECT "id", "slug", "client_name", "project_slug",
                  COALESCE("role_translations"->>'en', '') AS "company",
                  COALESCE("quote_translations"->>'en', '') AS "quote",
                  COALESCE("tag_translations"->>'en', '') AS "project_type",
                  "rating", "featured", "status",
                  ("status" = 'published') AS "is_published",
                  "sort_order" AS "display_order",
                  "created_at"
           FROM "testimonials"
           ORDER BY "sort_order" ASC, "created_at" DESC`
        );
        return res.json({ ok: true, data: rows });
      }
      if (req.method === 'POST') {
        const b = req.body || {};
        const clientName = String(b.clientName || b.client_name || '').trim();
        const quote = String(b.quote || '').trim();
        if (!clientName || !quote) {
          return res.status(400).json({ ok: false, error: 'Client name and quote are required.' });
        }
        const slug = slugify(b.slug || `${clientName}-${crypto.randomUUID().slice(0, 5)}`, 'testimonial');
        const status = VALID_SERVICE_STATUSES.has(b.status)
          ? b.status
          : (b.isPublished === false ? 'draft' : 'published');

        const { rows } = await pool.query(
          `INSERT INTO "testimonials" (
            "slug", "client_name", "tag_translations", "quote_translations",
            "role_translations", "rating", "status", "sort_order"
          ) VALUES ($1, $2, $3::jsonb, $4::jsonb, $5::jsonb, $6, $7, $8)
          RETURNING *`,
          [
            slug,
            clientName,
            JSON.stringify({ en: String(b.projectType || '') }),
            JSON.stringify({ en: quote }),
            JSON.stringify({ en: String(b.company || '') }),
            Math.min(5, Math.max(1, Number(b.rating || 5))),
            status,
            Number(b.displayOrder || 0)
          ]
        );
        return res.status(201).json({ ok: true, data: rows[0] });
      }
      if (req.method === 'PUT' && resourceId) {
        const b = req.body || {};
        const clientName = String(b.clientName || b.client_name || '').trim();
        const quote = String(b.quote || '').trim();
        const status = VALID_SERVICE_STATUSES.has(b.status)
          ? b.status
          : (b.isPublished === false ? 'draft' : 'published');
        const { rows } = await pool.query(
          `UPDATE "testimonials"
           SET "client_name" = $1,
               "role_translations" = jsonb_set("role_translations", '{en}', to_jsonb($2::text)),
               "quote_translations" = jsonb_set("quote_translations", '{en}', to_jsonb($3::text)),
               "tag_translations" = jsonb_set("tag_translations", '{en}', to_jsonb($4::text)),
               "rating" = $5,
               "status" = $6,
               "sort_order" = $7,
               "updated_at" = NOW()
           WHERE "id" = $8
           RETURNING *`,
          [
            clientName,
            String(b.company || ''),
            quote,
            String(b.projectType || ''),
            Math.min(5, Math.max(1, Number(b.rating || 5))),
            status,
            Number(b.displayOrder || 0),
            resourceId
          ]
        );
        return res.json({ ok: true, data: rows[0] });
      }
      if (req.method === 'DELETE' && resourceId) {
        await pool.query('DELETE FROM "testimonials" WHERE "id" = $1', [resourceId]);
        return res.json({ ok: true });
      }
    }

    // 5. TEAM MEMBERS (team_members table)
    if (resource === 'team') {
      if (req.method === 'GET') {
        const { rows } = await pool.query(
          `SELECT "id", "slug", "name", "initial",
                  COALESCE("role_translations"->>'en', '') AS "role",
                  COALESCE("bio_translations"->>'en', '') AS "bio",
                  "status", "sort_order" AS "display_order",
                  "created_at"
           FROM "team_members"
           ORDER BY "sort_order" ASC, "created_at" ASC`
        );
        return res.json({ ok: true, data: rows });
      }
      if (req.method === 'POST') {
        const b = req.body || {};
        const name = String(b.name || '').trim();
        const role = String(b.role || '').trim();
        if (!name || !role) {
          return res.status(400).json({ ok: false, error: 'Team member name and role are required.' });
        }
        const slug = slugify(b.slug || `${name}-${crypto.randomUUID().slice(0, 5)}`, 'member');
        const initial = name.slice(0, 1).toUpperCase();
        const { rows } = await pool.query(
          `INSERT INTO "team_members" ("slug", "name", "initial", "role_translations", "bio_translations", "sort_order")
           VALUES ($1, $2, $3, $4::jsonb, $5::jsonb, $6)
           RETURNING *`,
          [
            slug,
            name,
            initial,
            JSON.stringify({ en: role }),
            JSON.stringify({ en: String(b.bio || '') }),
            Number(b.displayOrder || 0)
          ]
        );
        return res.status(201).json({ ok: true, data: rows[0] });
      }
      if (req.method === 'PUT' && resourceId) {
        const b = req.body || {};
        const name = String(b.name || '').trim();
        const role = String(b.role || '').trim();
        const { rows } = await pool.query(
          `UPDATE "team_members"
           SET "name" = $1,
               "role_translations" = jsonb_set("role_translations", '{en}', to_jsonb($2::text)),
               "bio_translations" = jsonb_set("bio_translations", '{en}', to_jsonb($3::text)),
               "sort_order" = $4,
               "updated_at" = NOW()
           WHERE "id" = $5
           RETURNING *`,
          [name, role, String(b.bio || ''), Number(b.displayOrder || 0), resourceId]
        );
        return res.json({ ok: true, data: rows[0] });
      }
      if (req.method === 'DELETE' && resourceId) {
        await pool.query('DELETE FROM "team_members" WHERE "id" = $1', [resourceId]);
        return res.json({ ok: true });
      }
    }

    // 6. LEADS / INQUIRIES (leads + lead_notes)
    if (resource === 'inquiries' || resource === 'leads') {
      if (req.method === 'GET') {
        const { rows } = await pool.query(
          `SELECT "id", "source", "name", "email", "phone", "company", "country",
                  "subject", "message", "project_type", "package_name", "services",
                  "budget", "timeline", "extra", "estimate_json", "estimated_value_dzd",
                  "status", "priority", "received_at", "updated_at"
           FROM "leads"
           ORDER BY "received_at" DESC
           LIMIT 500`
        );
        return res.json({ ok: true, data: rows });
      }
      if (req.method === 'PUT' && resourceId) {
        const b = req.body || {};
        const status = b.status && VALID_LEAD_STATUSES.has(b.status) ? b.status : null;
        if (b.status && !status) {
          return res.status(400).json({ ok: false, error: 'Invalid lead status value.' });
        }

        const { rows } = await pool.query(
          `UPDATE "leads"
           SET "status" = COALESCE($1, "status"),
               "updated_at" = NOW()
           WHERE "id" = $2
           RETURNING *`,
          [status, resourceId]
        );
        if (!rows.length) {
          return res.status(404).json({ ok: false, error: 'Inquiry not found.' });
        }

        if (typeof b.internalNotes === 'string' && b.internalNotes.trim()) {
          await pool.query(
            `INSERT INTO "lead_notes" ("lead_id", "author_profile_id", "note", "note_type")
             VALUES ($1, $2, $3, 'internal')`,
            [resourceId, actor.profileId || null, b.internalNotes.trim()]
          );
        }

        await recordAdminAuditLog({
          adminProfileId: actor.profileId || null,
          authUserId: actor.authUserId || null,
          actorEmail: actor.email || 'api_key',
          actorRole: actor.role || 'admin_key',
          action: 'UPDATE_INQUIRY',
          resourceType: 'lead',
          resourceId,
          detailsJson: b,
          ipAddress: ip,
          userAgent
        });
        return res.json({ ok: true, data: rows[0] });
      }
      if (req.method === 'DELETE' && resourceId) {
        await pool.query('DELETE FROM "leads" WHERE "id" = $1', [resourceId]);
        return res.json({ ok: true });
      }
    }

    // 7. PRICING CONFIG (pricing_configs)
    if (resource === 'pricing') {
      if (req.method === 'GET') {
        const { rows } = await pool.query(
          'SELECT * FROM "pricing_configs" WHERE "key" = $1 LIMIT 1',
          ['default']
        );
        const cfg = rows[0] || null;
        const catalog = cfg && cfg.catalog_json && typeof cfg.catalog_json === 'object' ? cfg.catalog_json : {};
        const rawServices = Array.isArray(catalog.services) ? catalog.services : [];
        const rawFeatures = Array.isArray(catalog.features) ? catalog.features : [];

        const tiers = rawServices.map((s) => ({
          id: s.id,
          name: (s.label && (s.label.en || s.label.fr)) || s.id,
          description: (s.description && (s.description.en || s.description.fr)) || s.categoryId || '',
          base_price_dzd: Number(s.basePriceDzd || 0)
        }));

        const addons = rawFeatures.map((f) => ({
          id: f.id,
          name: (f.label && (f.label.en || f.label.fr)) || f.id,
          description: (f.description && (f.description.en || f.description.fr)) || '',
          price_dzd: Number(f.priceDzd || 0)
        }));

        return res.json({ ok: true, data: { tiers, addons, config: cfg } });
      }
    }

    // 8. MEDIA LIBRARY (media_assets)
    if (resource === 'media') {
      if (req.method === 'GET') {
        const { rows } = await pool.query(
          `SELECT "id", "filename_original" AS "original_name", "storage_provider",
                  "storage_bucket", "storage_key", "public_url", "mime_type",
                  "byte_size" AS "size_bytes", "folder", "is_public", "created_at"
           FROM "media_assets"
           ORDER BY "created_at" DESC`
        );
        return res.json({ ok: true, data: rows });
      }
      if (req.method === 'POST') {
        const b = req.body || {};
        const originalName = String(b.originalName || b.filename || '').trim();
        if (!originalName) {
          return res.status(400).json({ ok: false, error: 'Filename is required.' });
        }
        const storageKey = String(b.storageKey || `admin/${Date.now()}-${slugify(originalName, 'file')}`);
        const sha256 = String(b.sha256 || crypto.createHash('sha256').update(storageKey).digest('hex'));
        const { rows } = await pool.query(
          `INSERT INTO "media_assets" (
            "filename_original", "storage_provider", "storage_key", "public_url",
            "mime_type", "byte_size", "sha256", "uploaded_by"
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
          RETURNING "id", "filename_original" AS "original_name", "public_url", "mime_type", "byte_size" AS "size_bytes", "created_at"`,
          [
            originalName,
            b.storageProvider || 'supabase',
            storageKey,
            b.publicUrl || '',
            b.mimeType || 'image/jpeg',
            Math.max(0, Number(b.sizeBytes || 0)),
            sha256,
            actor.profileId || null
          ]
        );
        return res.status(201).json({ ok: true, data: rows[0] });
      }
      if (req.method === 'DELETE' && resourceId) {
        await pool.query('DELETE FROM "media_assets" WHERE "id" = $1', [resourceId]);
        return res.json({ ok: true });
      }
    }

    // 9. SETTINGS & SEO (site_settings)
    if (resource === 'settings') {
      if (req.method === 'GET') {
        const { rows } = await pool.query(
          'SELECT "key", "group_name", "is_public", "value", "updated_at" FROM "site_settings" ORDER BY "key" ASC'
        );
        return res.json({ ok: true, data: rows });
      }
      if (req.method === 'PUT') {
        const b = req.body || {};
        for (const [key, rawValue] of Object.entries(b)) {
          let parsedJson = rawValue;
          if (typeof rawValue === 'string') {
            try {
              parsedJson = JSON.parse(rawValue);
            } catch {
              parsedJson = { value: rawValue };
            }
          }
          await pool.query(
            `INSERT INTO "site_settings" ("key", "value", "updated_by")
             VALUES ($1, $2::jsonb, $3)
             ON CONFLICT ("key") DO UPDATE SET "value" = $2::jsonb, "updated_by" = $3, "updated_at" = NOW()`,
            [key, JSON.stringify(parsedJson ?? {}), actor.profileId || null]
          );
        }
        return res.json({ ok: true });
      }
    }

    // 10. ADMIN USERS & AUDIT LOGS
    if (resource === 'audit-logs') {
      if (req.method === 'GET') {
        const { rows } = await pool.query(
          'SELECT * FROM "admin_activity_logs" ORDER BY "created_at" DESC LIMIT 200'
        );
        return res.json({ ok: true, data: rows });
      }
    }
    if (resource === 'admin-users') {
      if (req.method === 'GET') {
        const { rows } = await pool.query(
          `SELECT ap.*, ar."slug" AS "role_slug", ar."name" AS "role_name"
           FROM "admin_profiles" ap
           JOIN "admin_roles" ar ON ar."id" = ap."role_id"
           ORDER BY ap."created_at" DESC`
        );
        return res.json({ ok: true, data: rows });
      }
    }

    return res.status(404).json({ ok: false, error: 'Admin endpoint not found.' });
  } catch (err) {
    if (err && err.code === '23505') {
      return res.status(409).json({ ok: false, error: 'A record with that unique identifier or slug already exists.' });
    }
    if (err && (err.code === '22P02' || err.code === '23514')) {
      return res.status(400).json({ ok: false, error: 'Invalid input or constraint violation.' });
    }
    console.error(`Admin API error [${resource}]:`, err && err.message ? err.message : err);
    return res.status(500).json({ ok: false, error: 'Internal server error in admin module.' });
  }
}
