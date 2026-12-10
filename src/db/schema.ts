import { relations, sql } from 'drizzle-orm';
import {
  boolean,
  check,
  customType,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid
} from 'drizzle-orm/pg-core';

const bytea = customType<{ data: Buffer; driverData: Buffer | Uint8Array }>({
  dataType() {
    return 'bytea';
  },
  toDriver(value: Buffer): Buffer {
    return value;
  },
  fromDriver(value: Buffer | Uint8Array): Buffer {
    return Buffer.isBuffer(value) ? value : Buffer.from(value);
  }
});

export interface LocalizedValue {
  en?: string;
  fr?: string;
  ar?: string;
}

// ==============================================================================
// 1. AUTHENTICATION & ADMINISTRATION (Identity delegated to Supabase Auth)
// ==============================================================================

export const adminRoles = pgTable(
  'admin_roles',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    slug: text('slug').notNull().unique(), // super_admin | admin | editor | sales
    name: text('name').notNull(),
    description: text('description').default('').notNull(),
    isSystem: boolean('is_system').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [
    check(
      'chk_admin_roles_slug',
      sql`${table.slug} IN ('super_admin', 'admin', 'editor', 'sales')`
    )
  ]
);

export const adminPermissions = pgTable('admin_permissions', {
  id: uuid('id').defaultRandom().primaryKey(),
  key: text('key').notNull().unique(),
  resource: text('resource').notNull(),
  action: text('action').notNull(),
  description: text('description').default('').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
});

export const adminRolePermissions = pgTable(
  'admin_role_permissions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    roleId: uuid('role_id')
      .references(() => adminRoles.id, { onDelete: 'cascade' })
      .notNull(),
    permissionId: uuid('permission_id')
      .references(() => adminPermissions.id, { onDelete: 'cascade' })
      .notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [uniqueIndex('uq_admin_role_permission').on(table.roleId, table.permissionId)]
);

/**
 * Administrator profiles strictly linked to Supabase Auth user UUID (auth.users.id).
 * Zero password hashes or custom auth secrets stored in application tables.
 */
export const adminProfiles = pgTable(
  'admin_profiles',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    authUserId: uuid('auth_user_id').notNull().unique(),
    email: text('email').notNull().unique(),
    displayName: text('display_name').notNull(),
    roleId: uuid('role_id')
      .references(() => adminRoles.id, { onDelete: 'restrict' })
      .notNull(),
    isActive: boolean('is_active').notNull().default(true),
    avatarUrl: text('avatar_url'),
    lastSignInAt: timestamp('last_sign_in_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [index('idx_admin_profiles_role').on(table.roleId)]
);

export const adminActivityLogs = pgTable(
  'admin_activity_logs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    adminProfileId: uuid('admin_profile_id').references(() => adminProfiles.id, {
      onDelete: 'set null'
    }),
    authUserId: uuid('auth_user_id'),
    actorEmail: text('actor_email'),
    actorRole: text('actor_role'),
    action: text('action').notNull(),
    resourceType: text('resource_type').notNull(),
    resourceId: text('resource_id'),
    detailsJson: jsonb('details_json').$type<Record<string, unknown>>().default({}).notNull(),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [
    index('idx_activity_resource').on(table.resourceType, table.resourceId),
    index('idx_activity_created').on(table.createdAt)
  ]
);

export const adminInvitations = pgTable(
  'admin_invitations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    email: text('email').notNull().unique(),
    token: text('token').notNull().unique(),
    roleId: uuid('role_id')
      .references(() => adminRoles.id, { onDelete: 'cascade' })
      .notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    isUsed: boolean('is_used').notNull().default(false),
    createdBy: uuid('created_by').references(() => adminProfiles.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [
    index('idx_invitations_token').on(table.token),
    index('idx_invitations_email').on(table.email)
  ]
);

// ==============================================================================
// 2. MEDIA ASSETS (Supabase Storage Primary + Database BYTEA Fallback)
// ==============================================================================

export const mediaAssets = pgTable(
  'media_assets',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    filenameOriginal: text('filename_original').notNull(),
    storageProvider: text('storage_provider').notNull().default('supabase'),
    storageBucket: text('storage_bucket').notNull().default('novaweb-media'),
    storageKey: text('storage_key').notNull().unique(),
    publicUrl: text('public_url').notNull(),
    mimeType: text('mime_type').notNull(),
    byteSize: integer('byte_size').notNull(),
    width: integer('width'),
    height: integer('height'),
    sha256: text('sha256').notNull(),
    binaryData: bytea('binary_data'),
    altTranslations: jsonb('alt_translations').$type<LocalizedValue>().default({}).notNull(),
    folder: text('folder').notNull().default('general'),
    isPublic: boolean('is_public').notNull().default(false),
    uploadedBy: uuid('uploaded_by').references(() => adminProfiles.id, {
      onDelete: 'set null'
    }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [
    index('idx_media_folder').on(table.folder),
    index('idx_media_public').on(table.isPublic),
    check('chk_media_byte_size', sql`${table.byteSize} >= 0`),
    check(
      'chk_media_provider',
      sql`${table.storageProvider} IN ('supabase', 'database', 's3', 'r2', 'vercel-blob')`
    )
  ]
);

// ==============================================================================
// 3. PROJECTS MANAGEMENT (Normalized Categories, Projects, Translations, Media)
// ==============================================================================

export const projectCategories = pgTable('project_categories', {
  id: uuid('id').defaultRandom().primaryKey(),
  slug: text('slug').notNull().unique(),
  nameEn: text('name_en').notNull(),
  nameFr: text('name_fr').notNull(),
  nameAr: text('name_ar').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});

export const projects = pgTable(
  'projects',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    slug: text('slug').notNull().unique(),
    categoryId: uuid('category_id')
      .references(() => projectCategories.id, { onDelete: 'restrict' })
      .notNull(),
    clientName: text('client_name').notNull(),
    status: text('status').notNull().default('published'),
    featured: boolean('featured').notNull().default(false),
    sortOrder: integer('sort_order').notNull().default(0),
    liveUrl: text('live_url'),
    accentGradient: text('accent_gradient'),
    techStack: jsonb('tech_stack').$type<string[]>().default([]).notNull(),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    updatedBy: uuid('updated_by').references(() => adminProfiles.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [
    index('idx_projects_status_sort').on(table.status, table.sortOrder),
    index('idx_projects_featured').on(table.featured),
    index('idx_projects_category').on(table.categoryId),
    check('chk_projects_status', sql`${table.status} IN ('draft', 'published', 'archived')`)
  ]
);

export const projectTranslations = pgTable(
  'project_translations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    projectId: uuid('project_id')
      .references(() => projects.id, { onDelete: 'cascade' })
      .notNull(),
    lang: text('lang').notNull(),
    title: text('title').notNull(),
    subtitle: text('subtitle').default('').notNull(),
    summary: text('summary').default('').notNull(),
    description: text('description').default('').notNull(),
    challenge: text('challenge').default('').notNull(),
    solution: text('solution').default('').notNull(),
    outcome: text('outcome').default('').notNull(),
    deliverablesJson: jsonb('deliverables_json').$type<string[]>().default([]).notNull(),
    featuresJson: jsonb('features_json').$type<string[]>().default([]).notNull(),
    metricsJson: jsonb('metrics_json')
      .$type<Array<{ value: string; label: string }>>()
      .default([])
      .notNull(),
    highlightsJson: jsonb('highlights_json').$type<string[]>().default([]).notNull(),
    statusLabel: text('status_label').default('').notNull(),
    note: text('note').default('').notNull(),
    metaTitle: text('meta_title'),
    metaDescription: text('meta_description'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [
    uniqueIndex('uq_project_translation_lang').on(table.projectId, table.lang),
    index('idx_project_trans_lang').on(table.lang),
    check('chk_project_trans_lang', sql`${table.lang} IN ('en', 'fr', 'ar')`)
  ]
);

export const projectMedia = pgTable(
  'project_media',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    projectId: uuid('project_id')
      .references(() => projects.id, { onDelete: 'cascade' })
      .notNull(),
    mediaAssetId: uuid('media_asset_id').references(() => mediaAssets.id, {
      onDelete: 'set null'
    }),
    mediaRole: text('media_role').notNull().default('cover'),
    publicUrl: text('public_url').notNull(),
    altTranslations: jsonb('alt_translations').$type<LocalizedValue>().default({}).notNull(),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [
    index('idx_project_media_project').on(table.projectId, table.sortOrder),
    uniqueIndex('uq_project_media_role_order').on(table.projectId, table.mediaRole, table.sortOrder),
    check('chk_project_media_role', sql`${table.mediaRole} IN ('cover', 'gallery', 'mobile', 'desktop')`)
  ]
);

// ==============================================================================
// 4. EDITORIAL, SERVICES, CRM LEADS, SETTINGS, ANALYTICS & BACKUPS
// ==============================================================================

export const blogPosts = pgTable(
  'blog_posts',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    slug: text('slug').notNull().unique(),
    authorProfileId: uuid('author_profile_id').references(() => adminProfiles.id, {
      onDelete: 'set null'
    }),
    authorDefault: text('author_default').notNull().default('NovaWeb Team'),
    coverMediaId: uuid('cover_media_id').references(() => mediaAssets.id, {
      onDelete: 'set null'
    }),
    coverImageUrl: text('cover_image_url'),
    tags: jsonb('tags').$type<string[]>().default([]).notNull(),
    publishedDate: text('published_date').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [index('idx_blog_posts_date').on(table.publishedDate)]
);

export const blogPostTranslations = pgTable(
  'blog_post_translations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    postId: uuid('post_id')
      .references(() => blogPosts.id, { onDelete: 'cascade' })
      .notNull(),
    lang: text('lang').notNull(),
    status: text('status').notNull().default('published'),
    scheduledAt: timestamp('scheduled_at', { withTimezone: true }),
    title: text('title').notNull(),
    excerpt: text('excerpt').notNull(),
    contentHtml: text('content_html').notNull(),
    category: text('category').notNull(),
    dateLabel: text('date_label').notNull(),
    authorLabel: text('author_label').notNull(),
    readTime: text('read_time').notNull(),
    imageAlt: text('image_alt'),
    metaTitle: text('meta_title'),
    metaDescription: text('meta_description'),
    ogImageUrl: text('og_image_url'),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [
    uniqueIndex('uq_blog_post_lang').on(table.postId, table.lang),
    index('idx_blog_trans_lang_status').on(table.lang, table.status),
    check('chk_blog_trans_lang', sql`${table.lang} IN ('en', 'fr', 'ar')`),
    check('chk_blog_trans_status', sql`${table.status} IN ('draft', 'published', 'scheduled')`)
  ]
);

export const services = pgTable(
  'services',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    slug: text('slug').notNull().unique(),
    numberLabel: text('number_label').notNull(),
    status: text('status').notNull().default('published'),
    sortOrder: integer('sort_order').notNull().default(0),
    basePriceDzd: integer('base_price_dzd'),
    translations: jsonb('translations').$type<Record<string, unknown>>().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [
    index('idx_services_status_sort').on(table.status, table.sortOrder),
    check('chk_services_status', sql`${table.status} IN ('draft', 'published', 'archived')`)
  ]
);

export const leads = pgTable(
  'leads',
  {
    id: text('id').primaryKey(),
    source: text('source').notNull().default('website'),
    name: text('name').notNull(),
    email: text('email').notNull(),
    phone: text('phone').default('').notNull(),
    company: text('company').default('').notNull(),
    country: text('country').default('').notNull(),
    subject: text('subject').default('').notNull(),
    message: text('message').default('').notNull(),
    projectType: text('project_type').default('').notNull(),
    packageName: text('package_name').default('').notNull(),
    services: text('services').default('').notNull(),
    budget: text('budget').default('').notNull(),
    timeline: text('timeline').default('').notNull(),
    extra: text('extra').default('').notNull(),
    estimateJson: jsonb('estimate_json').$type<Record<string, unknown> | null>(),
    status: text('status').notNull().default('new'),
    priority: text('priority').notNull().default('normal'),
    assignedTo: uuid('assigned_to').references(() => adminProfiles.id, {
      onDelete: 'set null'
    }),
    tags: jsonb('tags').$type<string[]>().default([]).notNull(),
    estimatedValueDzd: integer('estimated_value_dzd'),
    lastContactedAt: timestamp('last_contacted_at', { withTimezone: true }),
    receivedAt: timestamp('received_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [
    index('idx_leads_status_received').on(table.status, table.receivedAt),
    index('idx_leads_assigned_to').on(table.assignedTo),
    check(
      'chk_leads_status',
      sql`${table.status} IN ('new', 'contacted', 'qualified', 'proposal_sent', 'won', 'lost', 'archived')`
    ),
    check('chk_leads_priority', sql`${table.priority} IN ('low', 'normal', 'high', 'urgent')`)
  ]
);

export const leadNotes = pgTable(
  'lead_notes',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    leadId: text('lead_id')
      .references(() => leads.id, { onDelete: 'cascade' })
      .notNull(),
    authorProfileId: uuid('author_profile_id').references(() => adminProfiles.id, {
      onDelete: 'set null'
    }),
    note: text('note').notNull(),
    noteType: text('note_type').notNull().default('internal'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [index('idx_lead_notes_lead_id').on(table.leadId)]
);

export const testimonials = pgTable(
  'testimonials',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    slug: text('slug').notNull().unique(),
    clientName: text('client_name').notNull(),
    projectSlug: text('project_slug'),
    tagTranslations: jsonb('tag_translations').$type<LocalizedValue>().notNull(),
    quoteTranslations: jsonb('quote_translations').$type<LocalizedValue>().notNull(),
    roleTranslations: jsonb('role_translations').$type<LocalizedValue>().notNull(),
    avatarMediaId: uuid('avatar_media_id').references(() => mediaAssets.id, {
      onDelete: 'set null'
    }),
    rating: integer('rating').notNull().default(5),
    featured: boolean('featured').notNull().default(true),
    status: text('status').notNull().default('published'),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [
    index('idx_testimonials_status_sort').on(table.status, table.sortOrder),
    check('chk_testimonials_rating', sql`${table.rating} >= 1 AND ${table.rating} <= 5`),
    check('chk_testimonials_status', sql`${table.status} IN ('draft', 'published', 'archived')`)
  ]
);

export const teamMembers = pgTable(
  'team_members',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    slug: text('slug').notNull().unique(),
    name: text('name').notNull(),
    initial: text('initial').notNull(),
    roleTranslations: jsonb('role_translations').$type<LocalizedValue>().notNull(),
    bioTranslations: jsonb('bio_translations').$type<LocalizedValue>().notNull(),
    avatarMediaId: uuid('avatar_media_id').references(() => mediaAssets.id, {
      onDelete: 'set null'
    }),
    socialLinks: jsonb('social_links').$type<Record<string, string>>().default({}).notNull(),
    status: text('status').notNull().default('published'),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [
    index('idx_team_status_sort').on(table.status, table.sortOrder),
    check('chk_team_status', sql`${table.status} IN ('draft', 'published', 'archived')`)
  ]
);

export const siteSettings = pgTable('site_settings', {
  key: text('key').primaryKey(),
  groupName: text('group_name').notNull().default('general'),
  isPublic: boolean('is_public').notNull().default(false),
  value: jsonb('value').$type<Record<string, unknown>>().notNull(),
  updatedBy: uuid('updated_by').references(() => adminProfiles.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});

export const seoMetadata = pgTable('seo_metadata', {
  id: uuid('id').defaultRandom().primaryKey(),
  pageKey: text('page_key').notNull().unique(),
  canonicalUrl: text('canonical_url'),
  robotsDirective: text('robots_directive').notNull().default('index, follow'),
  ogType: text('og_type').notNull().default('website'),
  ogImageUrl: text('og_image_url'),
  structuredDataJson: jsonb('structured_data_json').$type<Record<string, unknown> | null>(),
  translations: jsonb('translations')
    .$type<Record<string, { title: string; description: string }>>()
    .notNull(),
  updatedBy: uuid('updated_by').references(() => adminProfiles.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});

export const pricingConfigs = pgTable('pricing_configs', {
  key: text('key').primaryKey(),
  dzdPerUsdt: integer('dzd_per_usdt').notNull().default(245),
  includedPages: integer('included_pages').notNull().default(5),
  extraPagePriceDzd: integer('extra_page_price_dzd').notNull().default(5000),
  extraLanguagePriceDzd: integer('extra_language_price_dzd').notNull().default(12000),
  translationRateUpTo5Dzd: integer('translation_rate_up_to_5_dzd').notNull().default(8000),
  translationRate6PlusDzd: integer('translation_rate_6_plus_dzd').notNull().default(15000),
  domainComAnnualDzd: integer('domain_com_annual_dzd').notNull().default(3000),
  catalogJson: jsonb('catalog_json').$type<Record<string, unknown>>().notNull(),
  updatedBy: uuid('updated_by').references(() => adminProfiles.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull()
});

export const analyticsEvents = pgTable(
  'analytics_events',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    eventType: text('event_type').notNull(),
    pagePath: text('page_path').notNull(),
    entitySlug: text('entity_slug'),
    lang: text('lang').notNull().default('en'),
    referrerDomain: text('referrer_domain'),
    deviceType: text('device_type').notNull().default('desktop'),
    metaJson: jsonb('meta_json').$type<Record<string, unknown>>().default({}).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [
    index('idx_analytics_event_created').on(table.eventType, table.createdAt),
    index('idx_analytics_page_created').on(table.pagePath, table.createdAt),
    check('chk_analytics_lang', sql`${table.lang} IN ('en', 'fr', 'ar')`)
  ]
);

export const notifications = pgTable(
  'notifications',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    type: text('type').notNull(),
    title: text('title').notNull(),
    body: text('body').notNull(),
    link: text('link'),
    targetRole: text('target_role'),
    targetProfileId: uuid('target_profile_id').references(() => adminProfiles.id, {
      onDelete: 'cascade'
    }),
    isRead: boolean('is_read').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
  },
  (table) => [index('idx_notifications_unread').on(table.isRead, table.createdAt)]
);

export const backups = pgTable('backups', {
  id: uuid('id').defaultRandom().primaryKey(),
  label: text('label').notNull(),
  scope: text('scope').notNull().default('full'),
  checksumSha256: text('checksum_sha256').notNull(),
  byteSize: integer('byte_size').notNull(),
  payloadJson: jsonb('payload_json').$type<Record<string, unknown>>().notNull(),
  createdBy: uuid('created_by').references(() => adminProfiles.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
});

// ==============================================================================
// 5. DRIZZLE RELATIONS
// ==============================================================================

export const adminRolesRelations = relations(adminRoles, ({ many }) => ({
  profiles: many(adminProfiles),
  rolePermissions: many(adminRolePermissions)
}));

export const adminPermissionsRelations = relations(adminPermissions, ({ many }) => ({
  rolePermissions: many(adminRolePermissions)
}));

export const adminRolePermissionsRelations = relations(adminRolePermissions, ({ one }) => ({
  role: one(adminRoles, {
    fields: [adminRolePermissions.roleId],
    references: [adminRoles.id]
  }),
  permission: one(adminPermissions, {
    fields: [adminRolePermissions.permissionId],
    references: [adminPermissions.id]
  })
}));

export const adminProfilesRelations = relations(adminProfiles, ({ one, many }) => ({
  role: one(adminRoles, {
    fields: [adminProfiles.roleId],
    references: [adminRoles.id]
  }),
  activityLogs: many(adminActivityLogs),
  assignedLeads: many(leads)
}));

export const projectCategoriesRelations = relations(projectCategories, ({ many }) => ({
  projects: many(projects)
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  category: one(projectCategories, {
    fields: [projects.categoryId],
    references: [projectCategories.id]
  }),
  translations: many(projectTranslations),
  media: many(projectMedia),
  editor: one(adminProfiles, {
    fields: [projects.updatedBy],
    references: [adminProfiles.id]
  })
}));

export const projectTranslationsRelations = relations(projectTranslations, ({ one }) => ({
  project: one(projects, {
    fields: [projectTranslations.projectId],
    references: [projects.id]
  })
}));

export const projectMediaRelations = relations(projectMedia, ({ one }) => ({
  project: one(projects, {
    fields: [projectMedia.projectId],
    references: [projects.id]
  }),
  asset: one(mediaAssets, {
    fields: [projectMedia.mediaAssetId],
    references: [mediaAssets.id]
  })
}));

export const blogPostsRelations = relations(blogPosts, ({ one, many }) => ({
  author: one(adminProfiles, {
    fields: [blogPosts.authorProfileId],
    references: [adminProfiles.id]
  }),
  coverMedia: one(mediaAssets, {
    fields: [blogPosts.coverMediaId],
    references: [mediaAssets.id]
  }),
  translations: many(blogPostTranslations)
}));

export const blogPostTranslationsRelations = relations(blogPostTranslations, ({ one }) => ({
  post: one(blogPosts, {
    fields: [blogPostTranslations.postId],
    references: [blogPosts.id]
  })
}));

export const leadsRelations = relations(leads, ({ one, many }) => ({
  assignee: one(adminProfiles, {
    fields: [leads.assignedTo],
    references: [adminProfiles.id]
  }),
  notes: many(leadNotes)
}));

export const leadNotesRelations = relations(leadNotes, ({ one }) => ({
  lead: one(leads, {
    fields: [leadNotes.leadId],
    references: [leads.id]
  }),
  author: one(adminProfiles, {
    fields: [leadNotes.authorProfileId],
    references: [adminProfiles.id]
  })
}));

export const adminInvitationsRelations = relations(adminInvitations, ({ one }) => ({
  role: one(adminRoles, {
    fields: [adminInvitations.roleId],
    references: [adminRoles.id]
  }),
  creator: one(adminProfiles, {
    fields: [adminInvitations.createdBy],
    references: [adminProfiles.id]
  })
}));
