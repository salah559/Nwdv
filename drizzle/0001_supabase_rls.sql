-- Supabase Row Level Security (RLS) & Strict Role-Based Access Policies

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    CREATE ROLE "anon" NOLOGIN;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    CREATE ROLE "authenticated" NOLOGIN;
  END IF;
END $$;
--> statement-breakpoint

GRANT USAGE ON SCHEMA "public" TO "anon", "authenticated";
--> statement-breakpoint
REVOKE ALL ON ALL TABLES IN SCHEMA "public" FROM "anon", "authenticated";
--> statement-breakpoint
GRANT SELECT ON TABLE
  "public"."project_categories",
  "public"."projects",
  "public"."project_translations",
  "public"."project_media",
  "public"."media_assets",
  "public"."blog_posts",
  "public"."blog_post_translations",
  "public"."services",
  "public"."testimonials",
  "public"."team_members",
  "public"."seo_metadata",
  "public"."pricing_configs",
  "public"."site_settings"
TO "anon";
--> statement-breakpoint
GRANT INSERT ON TABLE "public"."leads", "public"."analytics_events" TO "anon";
--> statement-breakpoint
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  "public"."admin_roles",
  "public"."admin_permissions",
  "public"."admin_role_permissions",
  "public"."admin_profiles",
  "public"."admin_activity_logs",
  "public"."media_assets",
  "public"."project_categories",
  "public"."projects",
  "public"."project_translations",
  "public"."project_media",
  "public"."blog_posts",
  "public"."blog_post_translations",
  "public"."services",
  "public"."leads",
  "public"."lead_notes",
  "public"."testimonials",
  "public"."team_members",
  "public"."site_settings",
  "public"."seo_metadata",
  "public"."pricing_configs",
  "public"."analytics_events",
  "public"."notifications",
  "public"."backups"
TO "authenticated";
--> statement-breakpoint

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.tables
    WHERE table_schema = 'auth' AND table_name = 'users'
  ) AND NOT EXISTS (
    SELECT 1
    FROM information_schema.table_constraints
    WHERE constraint_schema = 'public'
      AND table_name = 'admin_profiles'
      AND constraint_name = 'admin_profiles_auth_user_id_fk'
  ) THEN
    ALTER TABLE "public"."admin_profiles"
      ADD CONSTRAINT "admin_profiles_auth_user_id_fk"
      FOREIGN KEY ("auth_user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;
  END IF;
END $$;
--> statement-breakpoint

-- Portable Supabase Auth UID resolver (reads JWT sub claim identically on Supabase & PostgreSQL)
CREATE OR REPLACE FUNCTION "public"."novaweb_current_auth_uid"()
RETURNS uuid
LANGUAGE sql
STABLE
AS $$
  SELECT COALESCE(
    NULLIF(current_setting('request.jwt.claim.sub', true), '')::uuid,
    NULLIF((NULLIF(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub'), '')::uuid
  );
$$;
--> statement-breakpoint

CREATE OR REPLACE FUNCTION "public"."novaweb_is_active_admin"()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM "public"."admin_profiles" ap
    WHERE ap."auth_user_id" = "public"."novaweb_current_auth_uid"()
      AND ap."is_active" = true
  );
$$;
--> statement-breakpoint

CREATE OR REPLACE FUNCTION "public"."novaweb_has_permission"(perm_key text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM "public"."admin_profiles" ap
    JOIN "public"."admin_roles" ar ON ar."id" = ap."role_id"
    LEFT JOIN "public"."admin_role_permissions" arp ON arp."role_id" = ar."id"
    LEFT JOIN "public"."admin_permissions" p ON p."id" = arp."permission_id"
    WHERE ap."auth_user_id" = "public"."novaweb_current_auth_uid"()
      AND ap."is_active" = true
      AND (ar."slug" = 'super_admin' OR p."key" = perm_key)
  );
$$;
--> statement-breakpoint

-- Enable RLS across all 23 domain tables and internal migration ledger
ALTER TABLE "public"."admin_roles" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."admin_permissions" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."admin_role_permissions" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."admin_profiles" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."admin_activity_logs" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."media_assets" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."project_categories" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."projects" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."project_translations" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."project_media" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."blog_posts" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."blog_post_translations" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."services" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."leads" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."lead_notes" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."testimonials" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."team_members" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."site_settings" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."seo_metadata" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."pricing_configs" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."analytics_events" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."notifications" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."backups" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = '_novaweb_migrations'
  ) THEN
    ALTER TABLE "public"."_novaweb_migrations" ENABLE ROW LEVEL SECURITY;
  END IF;
END $$;
--> statement-breakpoint

-- 1. Auth & Administration (strictly private; active RBAC roles only)
CREATE POLICY "admin_roles_read_admins" ON "public"."admin_roles"
  FOR SELECT TO authenticated
  USING ("public"."novaweb_is_active_admin"());
--> statement-breakpoint
CREATE POLICY "admin_roles_manage_super" ON "public"."admin_roles"
  FOR ALL TO authenticated
  USING ("public"."novaweb_has_permission"('admin.manage'))
  WITH CHECK ("public"."novaweb_has_permission"('admin.manage'));
--> statement-breakpoint

CREATE POLICY "admin_permissions_read_admins" ON "public"."admin_permissions"
  FOR SELECT TO authenticated
  USING ("public"."novaweb_is_active_admin"());
--> statement-breakpoint
CREATE POLICY "admin_permissions_manage_super" ON "public"."admin_permissions"
  FOR ALL TO authenticated
  USING ("public"."novaweb_has_permission"('admin.manage'))
  WITH CHECK ("public"."novaweb_has_permission"('admin.manage'));
--> statement-breakpoint

CREATE POLICY "admin_role_perms_read_admins" ON "public"."admin_role_permissions"
  FOR SELECT TO authenticated
  USING ("public"."novaweb_is_active_admin"());
--> statement-breakpoint
CREATE POLICY "admin_role_perms_manage_super" ON "public"."admin_role_permissions"
  FOR ALL TO authenticated
  USING ("public"."novaweb_has_permission"('admin.manage'))
  WITH CHECK ("public"."novaweb_has_permission"('admin.manage'));
--> statement-breakpoint

CREATE POLICY "admin_profiles_self_or_manage" ON "public"."admin_profiles"
  FOR SELECT TO authenticated
  USING (
    "auth_user_id" = "public"."novaweb_current_auth_uid"()
    OR "public"."novaweb_has_permission"('admin.manage')
  );
--> statement-breakpoint
CREATE POLICY "admin_profiles_manage_super" ON "public"."admin_profiles"
  FOR ALL TO authenticated
  USING ("public"."novaweb_has_permission"('admin.manage'))
  WITH CHECK ("public"."novaweb_has_permission"('admin.manage'));
--> statement-breakpoint

CREATE POLICY "admin_activity_logs_read_audit" ON "public"."admin_activity_logs"
  FOR SELECT TO authenticated
  USING ("public"."novaweb_has_permission"('audit.read'));
--> statement-breakpoint
CREATE POLICY "admin_activity_logs_insert_admins" ON "public"."admin_activity_logs"
  FOR INSERT TO authenticated
  WITH CHECK ("public"."novaweb_is_active_admin"());
--> statement-breakpoint

-- 2. Public Content (published visibility ONLY for anon/public; RBAC permission required for writes)
CREATE POLICY "project_categories_public_read" ON "public"."project_categories"
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM "public"."projects" p
      WHERE p."category_id" = "id" AND p."status" = 'published'
    )
    OR "public"."novaweb_is_active_admin"()
  );
--> statement-breakpoint
CREATE POLICY "project_categories_admin_write" ON "public"."project_categories"
  FOR ALL TO authenticated
  USING ("public"."novaweb_has_permission"('projects.write'))
  WITH CHECK ("public"."novaweb_has_permission"('projects.write'));
--> statement-breakpoint

CREATE POLICY "projects_public_read" ON "public"."projects"
  FOR SELECT TO anon, authenticated
  USING ("status" = 'published' OR "public"."novaweb_is_active_admin"());
--> statement-breakpoint
CREATE POLICY "projects_admin_write" ON "public"."projects"
  FOR ALL TO authenticated
  USING ("public"."novaweb_has_permission"('projects.write'))
  WITH CHECK ("public"."novaweb_has_permission"('projects.write'));
--> statement-breakpoint

CREATE POLICY "project_translations_public_read" ON "public"."project_translations"
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM "public"."projects" p
      WHERE p."id" = "project_id"
        AND (p."status" = 'published' OR "public"."novaweb_is_active_admin"())
    )
  );
--> statement-breakpoint
CREATE POLICY "project_translations_admin_write" ON "public"."project_translations"
  FOR ALL TO authenticated
  USING ("public"."novaweb_has_permission"('projects.write'))
  WITH CHECK ("public"."novaweb_has_permission"('projects.write'));
--> statement-breakpoint

CREATE POLICY "project_media_public_read" ON "public"."project_media"
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM "public"."projects" p
      WHERE p."id" = "project_id"
        AND (p."status" = 'published' OR "public"."novaweb_is_active_admin"())
    )
  );
--> statement-breakpoint
CREATE POLICY "project_media_admin_write" ON "public"."project_media"
  FOR ALL TO authenticated
  USING ("public"."novaweb_has_permission"('projects.write'))
  WITH CHECK ("public"."novaweb_has_permission"('projects.write'));
--> statement-breakpoint

CREATE POLICY "media_assets_public_read" ON "public"."media_assets"
  FOR SELECT TO anon, authenticated
  USING ("is_public" = true OR "public"."novaweb_is_active_admin"());
--> statement-breakpoint
CREATE POLICY "media_assets_admin_write" ON "public"."media_assets"
  FOR ALL TO authenticated
  USING ("public"."novaweb_has_permission"('media.write'))
  WITH CHECK ("public"."novaweb_has_permission"('media.write'));
--> statement-breakpoint

CREATE POLICY "blog_posts_public_read" ON "public"."blog_posts"
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM "public"."blog_post_translations" bpt
      WHERE bpt."post_id" = "id" AND bpt."status" = 'published'
    )
    OR "public"."novaweb_is_active_admin"()
  );
--> statement-breakpoint
CREATE POLICY "blog_posts_admin_write" ON "public"."blog_posts"
  FOR ALL TO authenticated
  USING ("public"."novaweb_has_permission"('blog.write'))
  WITH CHECK ("public"."novaweb_has_permission"('blog.write'));
--> statement-breakpoint

CREATE POLICY "blog_translations_public_read" ON "public"."blog_post_translations"
  FOR SELECT TO anon, authenticated
  USING ("status" = 'published' OR "public"."novaweb_is_active_admin"());
--> statement-breakpoint
CREATE POLICY "blog_translations_admin_write" ON "public"."blog_post_translations"
  FOR ALL TO authenticated
  USING ("public"."novaweb_has_permission"('blog.write'))
  WITH CHECK ("public"."novaweb_has_permission"('blog.write'));
--> statement-breakpoint

CREATE POLICY "services_public_read" ON "public"."services"
  FOR SELECT TO anon, authenticated
  USING ("status" = 'published' OR "public"."novaweb_is_active_admin"());
--> statement-breakpoint
CREATE POLICY "services_admin_write" ON "public"."services"
  FOR ALL TO authenticated
  USING ("public"."novaweb_has_permission"('services.write'))
  WITH CHECK ("public"."novaweb_has_permission"('services.write'));
--> statement-breakpoint

CREATE POLICY "testimonials_public_read" ON "public"."testimonials"
  FOR SELECT TO anon, authenticated
  USING ("status" = 'published' OR "public"."novaweb_is_active_admin"());
--> statement-breakpoint
CREATE POLICY "testimonials_admin_write" ON "public"."testimonials"
  FOR ALL TO authenticated
  USING ("public"."novaweb_has_permission"('content.write'))
  WITH CHECK ("public"."novaweb_has_permission"('content.write'));
--> statement-breakpoint

CREATE POLICY "team_members_public_read" ON "public"."team_members"
  FOR SELECT TO anon, authenticated
  USING ("status" = 'published' OR "public"."novaweb_is_active_admin"());
--> statement-breakpoint
CREATE POLICY "team_members_admin_write" ON "public"."team_members"
  FOR ALL TO authenticated
  USING ("public"."novaweb_has_permission"('content.write'))
  WITH CHECK ("public"."novaweb_has_permission"('content.write'));
--> statement-breakpoint

CREATE POLICY "seo_metadata_public_read" ON "public"."seo_metadata"
  FOR SELECT TO anon, authenticated
  USING ("robots_directive" NOT ILIKE '%noindex%' OR "public"."novaweb_is_active_admin"());
--> statement-breakpoint
CREATE POLICY "seo_metadata_admin_write" ON "public"."seo_metadata"
  FOR ALL TO authenticated
  USING ("public"."novaweb_has_permission"('seo.write'))
  WITH CHECK ("public"."novaweb_has_permission"('seo.write'));
--> statement-breakpoint

CREATE POLICY "pricing_configs_public_read" ON "public"."pricing_configs"
  FOR SELECT TO anon, authenticated
  USING ("key" = 'default' OR "public"."novaweb_is_active_admin"());
--> statement-breakpoint
CREATE POLICY "pricing_configs_admin_write" ON "public"."pricing_configs"
  FOR ALL TO authenticated
  USING ("public"."novaweb_has_permission"('pricing.write'))
  WITH CHECK ("public"."novaweb_has_permission"('pricing.write'));
--> statement-breakpoint

CREATE POLICY "site_settings_public_read" ON "public"."site_settings"
  FOR SELECT TO anon, authenticated
  USING ("is_public" = true OR "public"."novaweb_is_active_admin"());
--> statement-breakpoint
CREATE POLICY "site_settings_admin_write" ON "public"."site_settings"
  FOR ALL TO authenticated
  USING ("public"."novaweb_has_permission"('settings.write'))
  WITH CHECK ("public"."novaweb_has_permission"('settings.write'));
--> statement-breakpoint

-- 3. CRM Leads, Notes, Notifications, Backups & Analytics (strictly private reads; validated public inserts)
CREATE POLICY "leads_public_submit" ON "public"."leads"
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    char_length(trim("name")) > 0
    AND "email" ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
    AND "status" = 'new'
    AND "priority" = 'normal'
    AND "assigned_to" IS NULL
  );
--> statement-breakpoint
CREATE POLICY "leads_admin_read" ON "public"."leads"
  FOR SELECT TO authenticated
  USING ("public"."novaweb_has_permission"('leads.read'));
--> statement-breakpoint
CREATE POLICY "leads_admin_update" ON "public"."leads"
  FOR UPDATE TO authenticated
  USING ("public"."novaweb_has_permission"('leads.write'))
  WITH CHECK ("public"."novaweb_has_permission"('leads.write'));
--> statement-breakpoint
CREATE POLICY "leads_admin_delete" ON "public"."leads"
  FOR DELETE TO authenticated
  USING ("public"."novaweb_has_permission"('leads.write'));
--> statement-breakpoint

CREATE POLICY "lead_notes_admin_read" ON "public"."lead_notes"
  FOR SELECT TO authenticated
  USING ("public"."novaweb_has_permission"('leads.read'));
--> statement-breakpoint
CREATE POLICY "lead_notes_admin_write" ON "public"."lead_notes"
  FOR ALL TO authenticated
  USING ("public"."novaweb_has_permission"('leads.write'))
  WITH CHECK ("public"."novaweb_has_permission"('leads.write'));
--> statement-breakpoint

CREATE POLICY "analytics_public_insert" ON "public"."analytics_events"
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    char_length(trim("event_type")) > 0
    AND char_length(trim("page_path")) > 0
    AND "lang" IN ('en', 'fr', 'ar')
  );
--> statement-breakpoint
CREATE POLICY "analytics_admin_read" ON "public"."analytics_events"
  FOR SELECT TO authenticated
  USING ("public"."novaweb_has_permission"('analytics.read'));
--> statement-breakpoint

CREATE POLICY "notifications_admin_only" ON "public"."notifications"
  FOR ALL TO authenticated
  USING ("public"."novaweb_is_active_admin"())
  WITH CHECK ("public"."novaweb_is_active_admin"());
--> statement-breakpoint

CREATE POLICY "backups_super_admin_only" ON "public"."backups"
  FOR ALL TO authenticated
  USING ("public"."novaweb_has_permission"('admin.manage'))
  WITH CHECK ("public"."novaweb_has_permission"('admin.manage'));
