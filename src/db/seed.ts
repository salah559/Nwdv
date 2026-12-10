import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { eq, sql } from 'drizzle-orm';
import {
  ANIMATION_OPTIONS,
  COMPLEXITY_MULTIPLIERS,
  DEFAULT_DZD_PER_USDT,
  DELIVERY_API_OPTIONS,
  DELIVERY_PRIORITIES,
  DESIGN_LEVELS,
  DOMAIN_COM_ANNUAL_DZD,
  EXTRA_LANGUAGE_PRICE_DZD,
  EXTRA_PAGE_PRICE_DZD,
  FEATURE_OPTIONS,
  HOSTING_OPTIONS,
  INCLUDED_PAGES,
  LANGUAGES_LIST,
  MAINTENANCE_OPTIONS,
  PAYMENT_OPTIONS,
  SERVICE_CATEGORIES,
  SERVICE_OPTIONS,
  TRANSLATION_RATE_6_PLUS_PAGES_DZD,
  TRANSLATION_RATE_UP_TO_5_PAGES_DZD
} from '../pricing/catalog.ts';
import { closeDb, getDb, getDbMode } from './index.ts';
import { runMigrationsUp } from './migrate.ts';
import {
  adminPermissions,
  adminRolePermissions,
  adminRoles,
  backups,
  blogPostTranslations,
  blogPosts,
  leads,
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
} from './schema.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..', '..');

type LangCode = 'en' | 'fr' | 'ar';
type LocalizedMap = Partial<Record<LangCode, string>>;
type LocalizedArrayMap = Partial<Record<LangCode, string[]>>;

interface LegacyMetricItem {
  label?: LocalizedMap;
  value?: LocalizedMap;
}

interface LegacyHighlightItem {
  title?: LocalizedMap;
  text?: LocalizedMap;
}

interface LegacyProjectRecord {
  name: string;
  category?: LocalizedMap;
  label?: LocalizedMap;
  lead?: LocalizedMap;
  services?: LocalizedArrayMap;
  status?: LocalizedMap;
  note?: LocalizedMap;
  link?: string;
  image?: string;
  color?: string;
  overview?: LocalizedMap;
  challenge?: LocalizedMap;
  solution?: LocalizedMap;
  features?: LocalizedArrayMap;
  contribution?: LocalizedMap;
  metrics?: LegacyMetricItem[];
  highlights?: LegacyHighlightItem[];
  outcome?: LocalizedMap;
}

interface LegacyArticle {
  slug: string;
  title: string;
  title_fr?: string;
  title_ar?: string;
  metaTitle?: string;
  metaTitle_fr?: string;
  metaTitle_ar?: string;
  metaDescription?: string;
  metaDescription_fr?: string;
  metaDescription_ar?: string;
  category: string;
  category_fr?: string;
  category_ar?: string;
  date: string;
  dateLabel: string;
  dateLabel_fr?: string;
  dateLabel_ar?: string;
  author: string;
  author_fr?: string;
  author_ar?: string;
  readTime: string;
  readTime_fr?: string;
  readTime_ar?: string;
  image?: string;
  imageAlt?: string;
  imageAlt_fr?: string;
  imageAlt_ar?: string;
  excerpt: string;
  excerpt_fr?: string;
  excerpt_ar?: string;
  content: string;
  content_fr?: string;
  content_ar?: string;
}

function extractAssignedObject<T>(source: string, varName: string): T {
  const marker = `var ${varName} = {`;
  const start = source.indexOf(marker);
  if (start === -1) {
    throw new Error(`Could not locate '${marker}' in source file.`);
  }
  const objStart = source.indexOf('{', start);
  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  let inBacktick = false;
  let escaped = false;

  for (let i = objStart; i < source.length; i++) {
    const ch = source[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      escaped = true;
      continue;
    }
    if (!inDouble && !inBacktick && ch === "'") {
      inSingle = !inSingle;
      continue;
    }
    if (!inSingle && !inBacktick && ch === '"') {
      inDouble = !inDouble;
      continue;
    }
    if (!inSingle && !inDouble && ch === '`') {
      inBacktick = !inBacktick;
      continue;
    }
    if (inSingle || inDouble || inBacktick) continue;

    if (ch === '{') depth += 1;
    else if (ch === '}') {
      depth -= 1;
      if (depth === 0) {
        const literal = source.slice(objStart, i + 1);
        return vm.runInNewContext(`(${literal})`, Object.create(null)) as T;
      }
    }
  }
  throw new Error(`Unterminated object literal for '${varName}'.`);
}

function pickLocalized(map: LocalizedMap | undefined, lang: LangCode, fallback = ''): string {
  if (!map) return fallback;
  return map[lang] || map.en || fallback;
}

function pickLocalizedArr(map: LocalizedArrayMap | undefined, lang: LangCode): string[] {
  if (!map) return [];
  const arr = map[lang] || map.en;
  return Array.isArray(arr) ? arr : [];
}

async function loadLegacyProjects(): Promise<Record<string, LegacyProjectRecord>> {
  const html = await fs.readFile(path.join(ROOT_DIR, 'case-study.html'), 'utf8');
  return extractAssignedObject<Record<string, LegacyProjectRecord>>(html, 'projects');
}

async function loadLegacyServices(): Promise<Record<string, Record<string, unknown>>> {
  const html = await fs.readFile(path.join(ROOT_DIR, 'service.html'), 'utf8');
  return extractAssignedObject<Record<string, Record<string, unknown>>>(html, 'services');
}

async function loadLegacyArticles(): Promise<LegacyArticle[]> {
  const js = await fs.readFile(path.join(ROOT_DIR, 'assets', 'js', 'articles.js'), 'utf8');
  const sandbox: { window: { NovaWebArticles?: LegacyArticle[] } } = { window: {} };
  vm.runInNewContext(js, sandbox);
  if (!Array.isArray(sandbox.window.NovaWebArticles)) {
    throw new Error('Could not load window.NovaWebArticles from assets/js/articles.js');
  }
  return sandbox.window.NovaWebArticles;
}

async function loadLegacyInquiries(): Promise<Array<Record<string, unknown>>> {
  try {
    const raw = await fs.readFile(path.join(ROOT_DIR, 'data', 'inquiries.json'), 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw err;
  }
}

/**
 * Strictly idempotent & non-destructive seed:
 * - Inserts missing baseline records via ON CONFLICT DO NOTHING (never overwrites existing DB rows)
 * - Creates zero administrator accounts in admin_profiles
 */
export async function runSeed() {
  await runMigrationsUp();
  const db = await getDb();

  const [legacyProjects, legacyServices, legacyArticles, legacyInquiries] = await Promise.all([
    loadLegacyProjects(),
    loadLegacyServices(),
    loadLegacyArticles(),
    loadLegacyInquiries()
  ]);

  let insertedRoles = 0;
  let insertedPermissions = 0;
  let insertedRolePermissions = 0;
  let insertedCategories = 0;
  let insertedProjects = 0;
  let insertedProjectTranslations = 0;
  let insertedProjectMedia = 0;
  let insertedArticles = 0;
  let insertedBlogTranslations = 0;
  let insertedServices = 0;
  let insertedTestimonials = 0;
  let insertedTeam = 0;
  let insertedPricing = 0;
  let insertedSettings = 0;
  let insertedSeo = 0;
  let insertedLeads = 0;

  await db.transaction(async (tx) => {
    // 1. Admin RBAC Roles & Permissions (Users link later via Supabase Auth — never hardcoded)
    const roleDefs = [
      {
        slug: 'super_admin',
        name: 'Super Administrator',
        description: 'Full platform ownership, user/role administration, backups, and security.'
      },
      {
        slug: 'admin',
        name: 'Administrator',
        description: 'Full CMS, CRM, pricing, SEO, and operational management.'
      },
      {
        slug: 'editor',
        name: 'Content Editor',
        description: 'Manage projects, multilingual articles, services, media, and SEO.'
      },
      {
        slug: 'sales',
        name: 'CRM / Sales Manager',
        description: 'Manage incoming client inquiries, quotes, lead notes, and analytics.'
      }
    ];

    const roleIdBySlug = new Map<string, string>();
    for (const r of roleDefs) {
      const inserted = await tx
        .insert(adminRoles)
        .values({ ...r, isSystem: true })
        .onConflictDoNothing({ target: adminRoles.slug })
        .returning({ id: adminRoles.id });
      if (inserted.length) {
        roleIdBySlug.set(r.slug, inserted[0].id);
        insertedRoles += 1;
      } else {
        const existing = await tx
          .select({ id: adminRoles.id })
          .from(adminRoles)
          .where(eq(adminRoles.slug, r.slug))
          .limit(1);
        if (existing.length) roleIdBySlug.set(r.slug, existing[0].id);
      }
    }

    const permissionDefs = [
      { key: 'admin.manage', resource: 'admin', action: 'manage', description: 'Manage admin profiles, roles, and backups' },
      { key: 'projects.write', resource: 'projects', action: 'write', description: 'Create and update projects and media' },
      { key: 'blog.write', resource: 'blog', action: 'write', description: 'Create and publish multilingual articles' },
      { key: 'services.write', resource: 'services', action: 'write', description: 'Manage service offerings' },
      { key: 'content.write', resource: 'content', action: 'write', description: 'Manage testimonials and team profiles' },
      { key: 'media.write', resource: 'media', action: 'write', description: 'Upload and organize media assets' },
      { key: 'leads.read', resource: 'leads', action: 'read', description: 'View customer inquiries and quotes' },
      { key: 'leads.write', resource: 'leads', action: 'write', description: 'Update lead status and CRM notes' },
      { key: 'pricing.write', resource: 'pricing', action: 'write', description: 'Configure smart pricing engine parameters' },
      { key: 'seo.write', resource: 'seo', action: 'write', description: 'Manage page metadata and canonicals' },
      { key: 'settings.write', resource: 'settings', action: 'write', description: 'Manage site-wide settings and analytics config' },
      { key: 'analytics.read', resource: 'analytics', action: 'read', description: 'View privacy-friendly analytics dashboards' },
      { key: 'audit.read', resource: 'audit', action: 'read', description: 'View administrator activity audit logs' }
    ];

    const permIdByKey = new Map<string, string>();
    for (const p of permissionDefs) {
      const inserted = await tx
        .insert(adminPermissions)
        .values(p)
        .onConflictDoNothing({ target: adminPermissions.key })
        .returning({ id: adminPermissions.id });
      if (inserted.length) {
        permIdByKey.set(p.key, inserted[0].id);
        insertedPermissions += 1;
      } else {
        const existing = await tx
          .select({ id: adminPermissions.id })
          .from(adminPermissions)
          .where(eq(adminPermissions.key, p.key))
          .limit(1);
        if (existing.length) permIdByKey.set(p.key, existing[0].id);
      }
    }

    const roleMatrix: Record<string, string[]> = {
      super_admin: permissionDefs.map((p) => p.key),
      admin: permissionDefs.filter((p) => p.key !== 'admin.manage').map((p) => p.key),
      editor: ['projects.write', 'blog.write', 'services.write', 'content.write', 'media.write', 'seo.write'],
      sales: ['leads.read', 'leads.write', 'analytics.read']
    };

    for (const [roleSlug, permKeys] of Object.entries(roleMatrix)) {
      const roleId = roleIdBySlug.get(roleSlug);
      if (!roleId) continue;
      for (const permKey of permKeys) {
        const permissionId = permIdByKey.get(permKey);
        if (!permissionId) continue;
        const ins = await tx
          .insert(adminRolePermissions)
          .values({ roleId, permissionId })
          .onConflictDoNothing({
            target: [adminRolePermissions.roleId, adminRolePermissions.permissionId]
          })
          .returning({ id: adminRolePermissions.id });
        if (ins.length) insertedRolePermissions += 1;
      }
    }

    // 2. Normalized Project Categories
    const categoryDefs = [
      {
        slug: 'website',
        nameEn: 'Website & Digital Presence',
        nameFr: 'Site web & Présence digitale',
        nameAr: 'موقع ويب وحضور رقمي',
        sortOrder: 1
      },
      {
        slug: 'system',
        nameEn: 'Business System & Web Application',
        nameFr: 'Système métier & Application web',
        nameAr: 'نظام أعمال وتطبيق ويب',
        sortOrder: 2
      }
    ];

    const categoryIdBySlug = new Map<string, string>();
    for (const cat of categoryDefs) {
      const inserted = await tx
        .insert(projectCategories)
        .values(cat)
        .onConflictDoNothing({ target: projectCategories.slug })
        .returning({ id: projectCategories.id });
      if (inserted.length) {
        categoryIdBySlug.set(cat.slug, inserted[0].id);
        insertedCategories += 1;
      } else {
        const existing = await tx
          .select({ id: projectCategories.id })
          .from(projectCategories)
          .where(eq(projectCategories.slug, cat.slug))
          .limit(1);
        if (existing.length) categoryIdBySlug.set(cat.slug, existing[0].id);
      }
    }

    // 3. Normalized Projects + Multilingual Translations (EN/FR/AR) + Media
    const projectOrder = ['nilvia', 'gluesta', 'lakasba', 'clinic-system'];
    const featuredSet = new Set(['nilvia', 'gluesta', 'lakasba']);

    for (let idx = 0; idx < projectOrder.length; idx++) {
      const slug = projectOrder[idx];
      const raw = legacyProjects[slug];
      if (!raw) continue;

      const catSlug = slug === 'clinic-system' ? 'system' : 'website';
      const categoryId = categoryIdBySlug.get(catSlug);
      if (!categoryId) continue;

      let projectId: string | undefined;
      const insertedProj = await tx
        .insert(projects)
        .values({
          slug,
          categoryId,
          clientName: raw.name || slug,
          status: 'published',
          featured: featuredSet.has(slug),
          sortOrder: idx + 1,
          liveUrl: typeof raw.link === 'string' && raw.link ? raw.link : null,
          accentGradient: typeof raw.color === 'string' ? raw.color : null,
          techStack:
            slug === 'clinic-system'
              ? ['TypeScript', 'React', 'Node.js', 'PostgreSQL']
              : ['HTML5', 'CSS3', 'JavaScript', 'Responsive UI'],
          publishedAt: new Date('2026-06-01T00:00:00Z')
        })
        .onConflictDoNothing({ target: projects.slug })
        .returning({ id: projects.id });

      if (insertedProj.length) {
        projectId = insertedProj[0].id;
        insertedProjects += 1;
      } else {
        const existing = await tx
          .select({ id: projects.id })
          .from(projects)
          .where(eq(projects.slug, slug))
          .limit(1);
        projectId = existing[0]?.id;
      }

      if (!projectId) continue;

      const langs: LangCode[] = ['en', 'fr', 'ar'];
      for (const lang of langs) {
        const localizedMetrics = (raw.metrics || []).map((m) => ({
          label: pickLocalized(m.label, lang),
          value: pickLocalized(m.value, lang)
        }));
        const localizedHighlights = (raw.highlights || []).map(
          (h) => `${pickLocalized(h.title, lang)}: ${pickLocalized(h.text, lang)}`
        );

        const subtitle = pickLocalized(raw.category, lang);
        const summary = pickLocalized(raw.lead, lang);
        const description = pickLocalized(raw.overview, lang);

        const insTr = await tx
          .insert(projectTranslations)
          .values({
            projectId,
            lang,
            title: raw.name,
            subtitle,
            summary,
            description,
            challenge: pickLocalized(raw.challenge, lang),
            solution: pickLocalized(raw.solution, lang),
            outcome: pickLocalized(raw.outcome, lang),
            deliverablesJson: pickLocalizedArr(raw.services, lang),
            featuresJson: pickLocalizedArr(raw.features, lang),
            metricsJson: localizedMetrics,
            highlightsJson: localizedHighlights,
            statusLabel: pickLocalized(raw.status, lang),
            note: pickLocalized(raw.note, lang),
            metaTitle: `${raw.name} — NovaWeb`,
            metaDescription: summary || description.slice(0, 160)
          })
          .onConflictDoNothing({
            target: [projectTranslations.projectId, projectTranslations.lang]
          })
          .returning({ id: projectTranslations.id });

        if (insTr.length) insertedProjectTranslations += 1;
      }

      if (typeof raw.image === 'string' && raw.image.trim()) {
        const publicUrl = raw.image.startsWith('/') ? raw.image : `/${raw.image}`;
        const insMedia = await tx
          .insert(projectMedia)
          .values({
            projectId,
            mediaRole: 'cover',
            publicUrl,
            altTranslations: {
              en: `${raw.name} showcase preview`,
              fr: `Aperçu du projet ${raw.name}`,
              ar: `معاينة مشروع ${raw.name}`
            },
            sortOrder: 1
          })
          .onConflictDoNothing({
            target: [projectMedia.projectId, projectMedia.mediaRole, projectMedia.sortOrder]
          })
          .returning({ id: projectMedia.id });

        if (insMedia.length) insertedProjectMedia += 1;
      }
    }

    // 4. Blog Articles + Translations (EN / FR / AR)
    for (const art of legacyArticles) {
      let postId: string | undefined;
      const insPost = await tx
        .insert(blogPosts)
        .values({
          slug: art.slug,
          authorDefault: art.author || 'NovaWeb Team',
          coverImageUrl: art.image || null,
          tags: [art.category].filter(Boolean),
          publishedDate: art.date || '2026-06-01'
        })
        .onConflictDoNothing({ target: blogPosts.slug })
        .returning({ id: blogPosts.id });

      if (insPost.length) {
        postId = insPost[0].id;
        insertedArticles += 1;
      } else {
        const existing = await tx
          .select({ id: blogPosts.id })
          .from(blogPosts)
          .where(eq(blogPosts.slug, art.slug))
          .limit(1);
        postId = existing[0]?.id;
      }

      if (!postId) continue;

      const langs: Array<{
        lang: LangCode;
        title: string;
        excerpt: string;
        contentHtml: string;
        category: string;
        dateLabel: string;
        authorLabel: string;
        readTime: string;
        imageAlt: string;
        metaTitle: string;
        metaDescription: string;
      }> = [
        {
          lang: 'en',
          title: art.title,
          excerpt: art.excerpt,
          contentHtml: art.content,
          category: art.category,
          dateLabel: art.dateLabel,
          authorLabel: art.author,
          readTime: art.readTime,
          imageAlt: art.imageAlt || art.title,
          metaTitle: art.metaTitle || `${art.title} | NovaWeb`,
          metaDescription: art.metaDescription || art.excerpt
        },
        {
          lang: 'fr',
          title: art.title_fr || art.title,
          excerpt: art.excerpt_fr || art.excerpt,
          contentHtml: art.content_fr || art.content,
          category: art.category_fr || art.category,
          dateLabel: art.dateLabel_fr || art.dateLabel,
          authorLabel: art.author_fr || art.author,
          readTime: art.readTime_fr || art.readTime,
          imageAlt: art.imageAlt_fr || art.imageAlt || art.title,
          metaTitle: art.metaTitle_fr || `${art.title_fr || art.title} | NovaWeb`,
          metaDescription: art.metaDescription_fr || art.excerpt_fr || art.excerpt
        },
        {
          lang: 'ar',
          title: art.title_ar || art.title,
          excerpt: art.excerpt_ar || art.excerpt,
          contentHtml: art.content_ar || art.content,
          category: art.category_ar || art.category,
          dateLabel: art.dateLabel_ar || art.dateLabel,
          authorLabel: art.author_ar || art.author,
          readTime: art.readTime_ar || art.readTime,
          imageAlt: art.imageAlt_ar || art.imageAlt || art.title,
          metaTitle: art.metaTitle_ar || `${art.title_ar || art.title} | NovaWeb`,
          metaDescription: art.metaDescription_ar || art.excerpt_ar || art.excerpt
        }
      ];

      const pubTs = new Date(`${art.date || '2026-06-01'}T09:00:00Z`);
      for (const tr of langs) {
        const insTr = await tx
          .insert(blogPostTranslations)
          .values({
            postId,
            lang: tr.lang,
            status: 'published',
            title: tr.title,
            excerpt: tr.excerpt,
            contentHtml: tr.contentHtml,
            category: tr.category,
            dateLabel: tr.dateLabel,
            authorLabel: tr.authorLabel,
            readTime: tr.readTime,
            imageAlt: tr.imageAlt,
            metaTitle: tr.metaTitle,
            metaDescription: tr.metaDescription,
            ogImageUrl: art.image || null,
            publishedAt: pubTs
          })
          .onConflictDoNothing({
            target: [blogPostTranslations.postId, blogPostTranslations.lang]
          })
          .returning({ id: blogPostTranslations.id });

        if (insTr.length) insertedBlogTranslations += 1;
      }
    }

    // 5. Services (6 existing services)
    const serviceOrder: Array<{ slug: string; num: string; basePriceDzd: number | null }> = [
      { slug: 'web-development', num: '01', basePriceDzd: 45000 },
      { slug: 'web-applications', num: '02', basePriceDzd: 300000 },
      { slug: 'business-systems', num: '03', basePriceDzd: 150000 },
      { slug: 'ecommerce', num: '04', basePriceDzd: 85000 },
      { slug: 'automation', num: '05', basePriceDzd: 65000 },
      { slug: 'custom-software', num: '06', basePriceDzd: 350000 }
    ];

    for (let i = 0; i < serviceOrder.length; i++) {
      const item = serviceOrder[i];
      const raw = legacyServices[item.slug];
      if (!raw) continue;

      const insSvc = await tx
        .insert(services)
        .values({
          slug: item.slug,
          numberLabel: item.num,
          status: 'published',
          sortOrder: i + 1,
          basePriceDzd: item.basePriceDzd,
          translations: raw
        })
        .onConflictDoNothing({ target: services.slug })
        .returning({ id: services.id });

      if (insSvc.length) insertedServices += 1;
    }

    // 6. Testimonials
    const initialTestimonials = [
      {
        slug: 'nilvia',
        clientName: 'Nilvia',
        projectSlug: 'nilvia',
        tagTranslations: { en: 'Corporate Website', fr: 'Site Vitrine', ar: 'موقع تعريفي للشركات' },
        quoteTranslations: {
          en: '“NovaWeb gave our brand a structured, trustworthy presence online. Visitors immediately understand what we offer and how to reach our team.”',
          fr: '« NovaWeb a donné à notre marque une présence en ligne structurée et fiable. Les visiteurs comprennent immédiatement nos services et comment nous contacter. »',
          ar: '«منحتنا NovaWeb حضورًا إلكترونيًا منظمًا وموثوقًا؛ أصبح الزوار يفهمون خدماتنا فورًا ويتواصلون مع فريقنا بسهولة.»'
        },
        roleTranslations: {
          en: 'Live digital presence · Algeria',
          fr: 'Présence digitale en ligne · Algérie',
          ar: 'حضور رقمي مباشر · الجزائر'
        }
      },
      {
        slug: 'gluesta',
        clientName: 'Gluesta',
        projectSlug: 'gluesta',
        tagTranslations: { en: 'Brand & Product Catalog', fr: 'Marque & Catalogue Produits', ar: 'علامة وكتالوج منتجات' },
        quoteTranslations: {
          en: '“Clean execution, clear communication from day one, and a fast website that presents our industrial product line with real credibility.”',
          fr: '« Exécution soignée, communication claire dès le premier jour et un site rapide qui présente notre gamme industrielle avec une vraie crédibilité. »',
          ar: '«تنفيذ متقن وتواصل واضح منذ اليوم الأول، وموقع سريع يعرض منتجاتنا الصناعية بمصداقية عالية.»'
        },
        roleTranslations: {
          en: 'AMB Adhesifs · Live website',
          fr: 'AMB Adhésifs · Site en ligne',
          ar: 'AMB Adhesifs · موقع منشور'
        }
      },
      {
        slug: 'lakasba',
        clientName: 'Lakasba',
        projectSlug: 'lakasba',
        tagTranslations: { en: 'Visual Brand Showcase', fr: 'Vitrine de Marque', ar: 'واجهة علامة إبداعية' },
        quoteTranslations: {
          en: '“They understood our brand identity quickly and built a responsive site that looks sharp on every screen without unnecessary clutter.”',
          fr: '« Ils ont vite compris notre identité de marque et conçu un site responsive soigné sur chaque écran, sans surcharge inutile. »',
          ar: '«فهموا هويتنا البصرية بسرعة وبنوا موقعًا متجاوبًا يظهر بأناقة على كل الشاشات دون تعقيد.»'
        },
        roleTranslations: {
          en: 'Arts & culture platform · Live website',
          fr: 'Plateforme arts & culture · Site en ligne',
          ar: 'منصة فنون وثقافة · موقع منشور'
        }
      }
    ];

    for (let i = 0; i < initialTestimonials.length; i++) {
      const t = initialTestimonials[i];
      const insTest = await tx
        .insert(testimonials)
        .values({ ...t, rating: 5, featured: true, status: 'published', sortOrder: i + 1 })
        .onConflictDoNothing({ target: testimonials.slug })
        .returning({ id: testimonials.id });
      if (insTest.length) insertedTestimonials += 1;
    }

    // 7. Team Members
    const initialTeam = [
      {
        slug: 'design-and-development',
        name: 'Design & Engineering',
        initial: 'N',
        roleTranslations: { en: 'Design & Development', fr: 'Design & Développement', ar: 'التصميم والتطوير' },
        bioTranslations: {
          en: 'Focused on building clear, useful digital products with strong attention to detail.',
          fr: 'Concentré sur la création de produits numériques clairs et utiles, avec un grand souci du détail.',
          ar: 'نركز على بناء منتجات رقمية واضحة ومفيدة مع عناية فائقة بالتفاصيل.'
        }
      },
      {
        slug: 'strategy-and-solutions',
        name: 'Strategy & Architecture',
        initial: 'W',
        roleTranslations: { en: 'Strategy & Solutions', fr: 'Stratégie & Solutions', ar: 'الاستراتيجية والحلول' },
        bioTranslations: {
          en: 'Focused on understanding business needs and turning them into practical digital solutions.',
          fr: 'Concentré sur la compréhension des besoins métier et leur transformation en solutions digitales pratiques.',
          ar: 'نركز على فهم احتياجات الأعمال وتحويلها إلى حلول رقمية عملية.'
        }
      }
    ];

    for (let i = 0; i < initialTeam.length; i++) {
      const member = initialTeam[i];
      const insTeam = await tx
        .insert(teamMembers)
        .values({ ...member, status: 'published', sortOrder: i + 1 })
        .onConflictDoNothing({ target: teamMembers.slug })
        .returning({ id: teamMembers.id });
      if (insTeam.length) insertedTeam += 1;
    }

    // 8. Pricing Engine Configuration
    const insPrice = await tx
      .insert(pricingConfigs)
      .values({
        key: 'default',
        dzdPerUsdt: DEFAULT_DZD_PER_USDT,
        includedPages: INCLUDED_PAGES,
        extraPagePriceDzd: EXTRA_PAGE_PRICE_DZD,
        extraLanguagePriceDzd: EXTRA_LANGUAGE_PRICE_DZD,
        translationRateUpTo5Dzd: TRANSLATION_RATE_UP_TO_5_PAGES_DZD,
        translationRate6PlusDzd: TRANSLATION_RATE_6_PLUS_PAGES_DZD,
        domainComAnnualDzd: DOMAIN_COM_ANNUAL_DZD,
        catalogJson: {
          categories: SERVICE_CATEGORIES,
          services: SERVICE_OPTIONS,
          languages: LANGUAGES_LIST,
          designLevels: DESIGN_LEVELS,
          animations: ANIMATION_OPTIONS,
          features: FEATURE_OPTIONS,
          deliveryApis: DELIVERY_API_OPTIONS,
          payments: PAYMENT_OPTIONS,
          complexityMultipliers: COMPLEXITY_MULTIPLIERS,
          deliveryPriorities: DELIVERY_PRIORITIES,
          hostingOptions: HOSTING_OPTIONS,
          maintenanceOptions: MAINTENANCE_OPTIONS
        }
      })
      .onConflictDoNothing({ target: pricingConfigs.key })
      .returning({ key: pricingConfigs.key });
    if (insPrice.length) insertedPricing += 1;

    // 9. Site Settings (only brand_profile & engineering_metrics marked public; analytics_config kept private)
    const defaultSettings: Array<{
      key: string;
      groupName: string;
      isPublic: boolean;
      value: Record<string, unknown>;
    }> = [
      {
        key: 'brand_profile',
        groupName: 'general',
        isPublic: true,
        value: {
          name: 'NovaWeb',
          email: 'novawebdv@gmail.com',
          phone: '+213 663 699 433',
          whatsappUrl: 'https://wa.me/213663699433',
          location: { en: 'Oran, Algeria', fr: 'Oran, Algérie', ar: 'وهران، الجزائر' },
          social: {
            facebook: 'https://www.facebook.com/profile.php?id=61581819304633',
            instagram: 'https://www.instagram.com/novawebdv?bqrl=MW9zd3czM2Z1MG1tbQ==',
            tiktok: 'https://www.tiktok.com/@novawebdv?is_from_webapp=1&sender_device=pc'
          }
        }
      },
      {
        key: 'analytics_config',
        groupName: 'analytics',
        isPublic: false,
        value: {
          firstPartyEnabled: true,
          privacyMode: 'anonymous_no_ip',
          ga4Enabled: Boolean((process.env['GA4_MEASUREMENT_ID'] || '').trim()),
          ga4MeasurementId: (process.env['GA4_MEASUREMENT_ID'] || '').trim()
        }
      },
      {
        key: 'engineering_metrics',
        groupName: 'content',
        isPublic: true,
        value: {
          items: [
            { target: 18, suffix: '+', label: { en: 'Digital products & systems shipped', fr: 'Produits et systèmes numériques livrés', ar: 'منتج ونظام رقمي منجز' } },
            { target: 99, suffix: '%', label: { en: 'Performance & speed benchmark', fr: 'Indice de performance et de vitesse', ar: 'مؤشر الأداء والسرعة' } },
            { target: 3, suffix: '', label: { en: 'Native languages (AR · FR · EN)', fr: 'Langues natives (AR · FR · EN)', ar: 'لغات مدعومة (عربي · فرنسي · إنجليزي)' } },
            { target: 48, suffix: 'h', label: { en: 'Hours to receive a clear roadmap', fr: 'Heures pour recevoir une feuille de route', ar: 'ساعة لاستلام خطة العمل' } }
          ]
        }
      }
    ];

    for (const s of defaultSettings) {
      const insSet = await tx
        .insert(siteSettings)
        .values(s)
        .onConflictDoNothing({ target: siteSettings.key })
        .returning({ key: siteSettings.key });
      if (insSet.length) insertedSettings += 1;
    }

    // 10. SEO Metadata
    const baseSiteUrl = (process.env['SITE_URL'] || 'https://novawebdv.com').replace(/\/+$/, '');
    const seoPages: Array<{
      pageKey: string;
      ogType: string;
      translations: Record<string, { title: string; description: string }>;
    }> = [
      {
        pageKey: 'index.html',
        ogType: 'website',
        translations: {
          en: { title: 'NovaWeb — Digital products built for real business progress', description: 'NovaWeb builds websites, web applications, and business software.' },
          fr: { title: 'NovaWeb — Des produits numériques conçus pour faire avancer votre activité', description: 'NovaWeb conçoit des sites web, applications et logiciels métiers.' },
          ar: { title: 'NovaWeb — منتجات رقمية مصممة لتطوير أعمالك', description: 'نوفاويب تبني مواقع الويب والتطبيقات وأنظمة إدارة الأعمال.' }
        }
      },
      {
        pageKey: 'services.html',
        ogType: 'website',
        translations: {
          en: { title: 'Services — NovaWeb', description: 'Explore NovaWeb services and starter pricing in DZD.' },
          fr: { title: 'Services — NovaWeb', description: 'Découvrez nos services et tarifs indicatifs en DZD.' },
          ar: { title: 'الخدمات — NovaWeb', description: 'استكشف خدمات NovaWeb وحلولها الرقمية.' }
        }
      },
      {
        pageKey: 'work.html',
        ogType: 'website',
        translations: {
          en: { title: 'Our Work — NovaWeb', description: 'Portfolio of websites and business management systems.' },
          fr: { title: 'Nos Réalisations — NovaWeb', description: 'Portfolio de sites web et systèmes de gestion.' },
          ar: { title: 'أعمالنا — NovaWeb', description: 'معرض أعمال NovaWeb من المواقع وأنظمة الأعمال.' }
        }
      },
      {
        pageKey: 'insights.html',
        ogType: 'website',
        translations: {
          en: { title: 'Insights — NovaWeb', description: 'Practical articles on web development, software, and automation.' },
          fr: { title: 'Articles — NovaWeb', description: 'Articles pratiques sur le développement web et le digital.' },
          ar: { title: 'المقالات — NovaWeb', description: 'مقالات عملية حول تطوير الويب والأتمتة.' }
        }
      },
      {
        pageKey: 'about.html',
        ogType: 'website',
        translations: {
          en: { title: 'About — NovaWeb', description: 'Learn about the NovaWeb digital engineering team in Algeria.' },
          fr: { title: 'À propos — NovaWeb', description: "Découvrez l'équipe digitale NovaWeb en Algérie." },
          ar: { title: 'من نحن — NovaWeb', description: 'تعرّف على فريق NovaWeb التقني في الجزائر.' }
        }
      },
      {
        pageKey: 'calculator.html',
        ogType: 'website',
        translations: {
          en: { title: 'Project Cost Calculator (DZD) — NovaWeb', description: 'Estimate project pricing in Algerian Dinar (DZD) or USDT.' },
          fr: { title: 'Calculateur de Coût Projet (DZD) — NovaWeb', description: 'Estimez le budget de votre projet en DZD ou USDT.' },
          ar: { title: 'حاسبة تكلفة المشروع (دج) — NovaWeb', description: 'احسب التكلفة التقديرية لمشروعك بالدينار الجزائري أو USDT.' }
        }
      }
    ];

    for (const seo of seoPages) {
      const insSeo = await tx
        .insert(seoMetadata)
        .values({
          pageKey: seo.pageKey,
          canonicalUrl: seo.pageKey === 'index.html' ? `${baseSiteUrl}/` : `${baseSiteUrl}/${seo.pageKey}`,
          robotsDirective: 'index, follow',
          ogType: seo.ogType,
          ogImageUrl: `${baseSiteUrl}/assets/img/novaweb-logo-horizontal.svg`,
          translations: seo.translations
        })
        .onConflictDoNothing({ target: seoMetadata.pageKey })
        .returning({ id: seoMetadata.id });
      if (insSeo.length) insertedSeo += 1;
    }

    // 11. Existing Inquiries
    for (const rawLead of legacyInquiries) {
      const id =
        typeof rawLead['id'] === 'string' && rawLead['id'].trim()
          ? rawLead['id'].trim()
          : `nw_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;
      const name = typeof rawLead['name'] === 'string' ? rawLead['name'] : 'Unknown';
      const email = typeof rawLead['email'] === 'string' ? rawLead['email'] : '';
      if (!email) continue;

      const estimateObj =
        rawLead['estimate'] && typeof rawLead['estimate'] === 'object'
          ? (rawLead['estimate'] as Record<string, unknown>)
          : null;
      const estimatedValueDzd =
        estimateObj && typeof estimateObj['total_dzd'] === 'number'
          ? Math.round(estimateObj['total_dzd'])
          : null;

      const insLead = await tx
        .insert(leads)
        .values({
          id,
          source: typeof rawLead['source'] === 'string' ? rawLead['source'] : 'website',
          name,
          email,
          phone: typeof rawLead['phone'] === 'string' ? rawLead['phone'] : '',
          company: typeof rawLead['company'] === 'string' ? rawLead['company'] : '',
          country: typeof rawLead['country'] === 'string' ? rawLead['country'] : '',
          subject: typeof rawLead['subject'] === 'string' ? rawLead['subject'] : '',
          message: typeof rawLead['message'] === 'string' ? rawLead['message'] : '',
          projectType: typeof rawLead['projectType'] === 'string' ? rawLead['projectType'] : '',
          packageName: typeof rawLead['packageName'] === 'string' ? rawLead['packageName'] : '',
          services: typeof rawLead['services'] === 'string' ? rawLead['services'] : '',
          budget: typeof rawLead['budget'] === 'string' ? rawLead['budget'] : '',
          timeline: typeof rawLead['timeline'] === 'string' ? rawLead['timeline'] : '',
          extra: typeof rawLead['extra'] === 'string' ? rawLead['extra'] : '',
          estimateJson: estimateObj,
          estimatedValueDzd,
          status: 'new',
          priority: 'normal',
          receivedAt:
            typeof rawLead['receivedAt'] === 'string'
              ? new Date(rawLead['receivedAt'])
              : new Date()
        })
        .onConflictDoNothing({ target: leads.id })
        .returning({ id: leads.id });
      if (insLead.length) insertedLeads += 1;
    }

    // 12. Baseline Snapshot Record (inserted once)
    const existingBackups = await tx
      .select({ count: sql<number>`count(*)::int` })
      .from(backups);
    if (Number(existingBackups[0]?.count || 0) === 0) {
      const snapshotPayload = {
        migratedAt: new Date().toISOString(),
        counts: {
          adminRoles: insertedRoles,
          adminPermissions: insertedPermissions,
          adminRolePermissions: insertedRolePermissions,
          projectCategories: insertedCategories,
          projects: insertedProjects,
          projectTranslations: insertedProjectTranslations,
          projectMedia: insertedProjectMedia,
          blogPosts: insertedArticles,
          blogTranslations: insertedBlogTranslations,
          services: insertedServices,
          testimonials: insertedTestimonials,
          teamMembers: insertedTeam,
          pricingConfigs: insertedPricing,
          siteSettings: insertedSettings,
          seoMetadata: insertedSeo,
          leads: insertedLeads
        }
      };
      const serialized = JSON.stringify(snapshotPayload);
      const checksumSha256 = crypto.createHash('sha256').update(serialized, 'utf8').digest('hex');

      await tx.insert(backups).values({
        label: 'Supabase Initial Non-Destructive Seed Snapshot',
        scope: 'seed_baseline',
        checksumSha256,
        byteSize: Buffer.byteLength(serialized, 'utf8'),
        payloadJson: snapshotPayload
      });
    }
  });

  return {
    adminRoles: insertedRoles,
    adminPermissions: insertedPermissions,
    adminRolePermissions: insertedRolePermissions,
    projectCategories: insertedCategories,
    projects: insertedProjects,
    projectTranslations: insertedProjectTranslations,
    projectMedia: insertedProjectMedia,
    blogPosts: insertedArticles,
    blogPostTranslations: insertedBlogTranslations,
    services: insertedServices,
    testimonials: insertedTestimonials,
    teamMembers: insertedTeam,
    pricingConfigs: insertedPricing,
    siteSettings: insertedSettings,
    seoMetadata: insertedSeo,
    leads: insertedLeads
  };
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isDirectRun) {
  runSeed()
    .then(async (counts) => {
      const mode = await getDbMode();
      console.log(JSON.stringify({ ok: true, mode, inserted: counts }, null, 2));
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exitCode = 1;
    })
    .finally(async () => {
      await closeDb();
    });
}
