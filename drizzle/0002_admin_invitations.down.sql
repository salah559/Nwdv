DROP POLICY IF EXISTS "admin_invitations_manage_admin" ON "public"."admin_invitations";
--> statement-breakpoint
ALTER TABLE "public"."admin_invitations" DISABLE ROW LEVEL SECURITY;
--> statement-breakpoint
DROP INDEX IF EXISTS "idx_invitations_email";
--> statement-breakpoint
DROP INDEX IF EXISTS "idx_invitations_token";
--> statement-breakpoint
ALTER TABLE "admin_invitations" DROP CONSTRAINT IF EXISTS "admin_invitations_created_by_admin_profiles_id_fk";
--> statement-breakpoint
ALTER TABLE "admin_invitations" DROP CONSTRAINT IF EXISTS "admin_invitations_role_id_admin_roles_id_fk";
--> statement-breakpoint
DROP TABLE IF EXISTS "admin_invitations";
