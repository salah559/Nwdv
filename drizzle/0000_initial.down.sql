-- Reversible rollback for 0000_initial.sql (23 normalized UUID-backed tables)

DROP TABLE IF EXISTS "analytics_events" CASCADE;
--> statement-breakpoint
DROP TABLE IF EXISTS "admin_activity_logs" CASCADE;
--> statement-breakpoint
DROP TABLE IF EXISTS "backups" CASCADE;
--> statement-breakpoint
DROP TABLE IF EXISTS "notifications" CASCADE;
--> statement-breakpoint
DROP TABLE IF EXISTS "pricing_configs" CASCADE;
--> statement-breakpoint
DROP TABLE IF EXISTS "seo_metadata" CASCADE;
--> statement-breakpoint
DROP TABLE IF EXISTS "site_settings" CASCADE;
--> statement-breakpoint
DROP TABLE IF EXISTS "lead_notes" CASCADE;
--> statement-breakpoint
DROP TABLE IF EXISTS "leads" CASCADE;
--> statement-breakpoint
DROP TABLE IF EXISTS "blog_post_translations" CASCADE;
--> statement-breakpoint
DROP TABLE IF EXISTS "blog_posts" CASCADE;
--> statement-breakpoint
DROP TABLE IF EXISTS "project_media" CASCADE;
--> statement-breakpoint
DROP TABLE IF EXISTS "project_translations" CASCADE;
--> statement-breakpoint
DROP TABLE IF EXISTS "projects" CASCADE;
--> statement-breakpoint
DROP TABLE IF EXISTS "project_categories" CASCADE;
--> statement-breakpoint
DROP TABLE IF EXISTS "services" CASCADE;
--> statement-breakpoint
DROP TABLE IF EXISTS "testimonials" CASCADE;
--> statement-breakpoint
DROP TABLE IF EXISTS "team_members" CASCADE;
--> statement-breakpoint
DROP TABLE IF EXISTS "media_assets" CASCADE;
--> statement-breakpoint
DROP TABLE IF EXISTS "admin_role_permissions" CASCADE;
--> statement-breakpoint
DROP TABLE IF EXISTS "admin_permissions" CASCADE;
--> statement-breakpoint
DROP TABLE IF EXISTS "admin_profiles" CASCADE;
--> statement-breakpoint
DROP TABLE IF EXISTS "admin_roles" CASCADE;
