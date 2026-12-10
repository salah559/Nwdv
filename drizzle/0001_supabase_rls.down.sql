-- Reversible rollback for 0001_supabase_rls.sql

DROP POLICY IF EXISTS "backups_super_admin_only" ON "public"."backups";
--> statement-breakpoint
DROP POLICY IF EXISTS "notifications_admin_only" ON "public"."notifications";
--> statement-breakpoint
DROP POLICY IF EXISTS "analytics_admin_read" ON "public"."analytics_events";
--> statement-breakpoint
DROP POLICY IF EXISTS "analytics_public_insert" ON "public"."analytics_events";
--> statement-breakpoint
DROP POLICY IF EXISTS "lead_notes_admin_write" ON "public"."lead_notes";
--> statement-breakpoint
DROP POLICY IF EXISTS "lead_notes_admin_read" ON "public"."lead_notes";
--> statement-breakpoint
DROP POLICY IF EXISTS "leads_admin_delete" ON "public"."leads";
--> statement-breakpoint
DROP POLICY IF EXISTS "leads_admin_update" ON "public"."leads";
--> statement-breakpoint
DROP POLICY IF EXISTS "leads_admin_read" ON "public"."leads";
--> statement-breakpoint
DROP POLICY IF EXISTS "leads_public_submit" ON "public"."leads";
--> statement-breakpoint
DROP POLICY IF EXISTS "site_settings_admin_write" ON "public"."site_settings";
--> statement-breakpoint
DROP POLICY IF EXISTS "site_settings_public_read" ON "public"."site_settings";
--> statement-breakpoint
DROP POLICY IF EXISTS "pricing_configs_admin_write" ON "public"."pricing_configs";
--> statement-breakpoint
DROP POLICY IF EXISTS "pricing_configs_public_read" ON "public"."pricing_configs";
--> statement-breakpoint
DROP POLICY IF EXISTS "seo_metadata_admin_write" ON "public"."seo_metadata";
--> statement-breakpoint
DROP POLICY IF EXISTS "seo_metadata_public_read" ON "public"."seo_metadata";
--> statement-breakpoint
DROP POLICY IF EXISTS "team_members_admin_write" ON "public"."team_members";
--> statement-breakpoint
DROP POLICY IF EXISTS "team_members_public_read" ON "public"."team_members";
--> statement-breakpoint
DROP POLICY IF EXISTS "testimonials_admin_write" ON "public"."testimonials";
--> statement-breakpoint
DROP POLICY IF EXISTS "testimonials_public_read" ON "public"."testimonials";
--> statement-breakpoint
DROP POLICY IF EXISTS "services_admin_write" ON "public"."services";
--> statement-breakpoint
DROP POLICY IF EXISTS "services_public_read" ON "public"."services";
--> statement-breakpoint
DROP POLICY IF EXISTS "blog_translations_admin_write" ON "public"."blog_post_translations";
--> statement-breakpoint
DROP POLICY IF EXISTS "blog_translations_public_read" ON "public"."blog_post_translations";
--> statement-breakpoint
DROP POLICY IF EXISTS "blog_posts_admin_write" ON "public"."blog_posts";
--> statement-breakpoint
DROP POLICY IF EXISTS "blog_posts_public_read" ON "public"."blog_posts";
--> statement-breakpoint
DROP POLICY IF EXISTS "media_assets_admin_write" ON "public"."media_assets";
--> statement-breakpoint
DROP POLICY IF EXISTS "media_assets_public_read" ON "public"."media_assets";
--> statement-breakpoint
DROP POLICY IF EXISTS "project_media_admin_write" ON "public"."project_media";
--> statement-breakpoint
DROP POLICY IF EXISTS "project_media_public_read" ON "public"."project_media";
--> statement-breakpoint
DROP POLICY IF EXISTS "project_translations_admin_write" ON "public"."project_translations";
--> statement-breakpoint
DROP POLICY IF EXISTS "project_translations_public_read" ON "public"."project_translations";
--> statement-breakpoint
DROP POLICY IF EXISTS "projects_admin_write" ON "public"."projects";
--> statement-breakpoint
DROP POLICY IF EXISTS "projects_public_read" ON "public"."projects";
--> statement-breakpoint
DROP POLICY IF EXISTS "project_categories_admin_write" ON "public"."project_categories";
--> statement-breakpoint
DROP POLICY IF EXISTS "project_categories_public_read" ON "public"."project_categories";
--> statement-breakpoint
DROP POLICY IF EXISTS "admin_activity_logs_insert_admins" ON "public"."admin_activity_logs";
--> statement-breakpoint
DROP POLICY IF EXISTS "admin_activity_logs_read_audit" ON "public"."admin_activity_logs";
--> statement-breakpoint
DROP POLICY IF EXISTS "admin_profiles_manage_super" ON "public"."admin_profiles";
--> statement-breakpoint
DROP POLICY IF EXISTS "admin_profiles_self_or_manage" ON "public"."admin_profiles";
--> statement-breakpoint
DROP POLICY IF EXISTS "admin_role_perms_manage_super" ON "public"."admin_role_permissions";
--> statement-breakpoint
DROP POLICY IF EXISTS "admin_role_perms_read_admins" ON "public"."admin_role_permissions";
--> statement-breakpoint
DROP POLICY IF EXISTS "admin_permissions_manage_super" ON "public"."admin_permissions";
--> statement-breakpoint
DROP POLICY IF EXISTS "admin_permissions_read_admins" ON "public"."admin_permissions";
--> statement-breakpoint
DROP POLICY IF EXISTS "admin_roles_manage_super" ON "public"."admin_roles";
--> statement-breakpoint
DROP POLICY IF EXISTS "admin_roles_read_admins" ON "public"."admin_roles";
--> statement-breakpoint

ALTER TABLE "public"."backups" DISABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."notifications" DISABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."analytics_events" DISABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."pricing_configs" DISABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."seo_metadata" DISABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."site_settings" DISABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."team_members" DISABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."testimonials" DISABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."lead_notes" DISABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."leads" DISABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."services" DISABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."blog_post_translations" DISABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."blog_posts" DISABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."project_media" DISABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."project_translations" DISABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."projects" DISABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."project_categories" DISABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."media_assets" DISABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."admin_activity_logs" DISABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."admin_profiles" DISABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."admin_role_permissions" DISABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."admin_permissions" DISABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "public"."admin_roles" DISABLE ROW LEVEL SECURITY;
--> statement-breakpoint
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = '_novaweb_migrations'
  ) THEN
    ALTER TABLE "public"."_novaweb_migrations" DISABLE ROW LEVEL SECURITY;
  END IF;
END $$;
--> statement-breakpoint

ALTER TABLE "public"."admin_profiles" DROP CONSTRAINT IF EXISTS "admin_profiles_auth_user_id_fk";
--> statement-breakpoint
DROP FUNCTION IF EXISTS "public"."novaweb_has_permission"(text);
--> statement-breakpoint
DROP FUNCTION IF EXISTS "public"."novaweb_is_active_admin"();
--> statement-breakpoint
DROP FUNCTION IF EXISTS "public"."novaweb_current_auth_uid"();
