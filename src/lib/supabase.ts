import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { eq } from 'drizzle-orm';
import { getPublicSupabaseConfig, getServerEnvConfig } from '../config/env.ts';
import { getDb } from '../db/index.ts';
import { adminProfiles, adminRoles } from '../db/schema.ts';

let adminClientSingleton: SupabaseClient | null = null;
let cachedAdminKeySignature = '';

/**
 * Server-only privileged Supabase client using SUPABASE_SERVICE_ROLE_KEY.
 * Never import or expose this in frontend bundles.
 */
export function createSupabaseAdminClient(): SupabaseClient {
  const { supabaseUrl, supabaseServiceRoleKey } = getServerEnvConfig();
  if (!supabaseUrl || !supabaseServiceRoleKey) {
    throw new Error(
      'Supabase server client is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.'
    );
  }

  const signature = `${supabaseUrl}::${supabaseServiceRoleKey.length}`;
  if (adminClientSingleton && cachedAdminKeySignature === signature) {
    return adminClientSingleton;
  }

  adminClientSingleton = createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false
    }
  });
  cachedAdminKeySignature = signature;
  return adminClientSingleton;
}

/**
 * Per-request RLS-respecting Supabase client using SUPABASE_ANON_KEY and optional caller JWT.
 */
export function createSupabaseAnonClient(accessToken?: string): SupabaseClient {
  const { supabaseUrl, supabaseAnonKey } = getPublicSupabaseConfig();
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      'Supabase public client is not configured. Set SUPABASE_URL and SUPABASE_ANON_KEY.'
    );
  }

  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false
    },
    ...(accessToken
      ? {
          global: {
            headers: {
              Authorization: `Bearer ${accessToken}`
            }
          }
        }
      : {})
  });
}

export interface VerifiedAdminContext {
  authUserId: string;
  email: string;
  profileId: string;
  roleSlug: string;
  displayName: string;
}

/**
 * Verifies a Supabase Auth Bearer JWT on the server and checks active membership in admin_profiles.
 */
export async function verifySupabaseAdminJwt(
  accessToken: string
): Promise<VerifiedAdminContext | null> {
  const token = (accessToken || '').trim();
  if (!token) return null;

  const { supabaseUrl, supabaseAnonKey, supabaseServiceRoleKey } = getServerEnvConfig();
  if (!supabaseUrl || (!supabaseAnonKey && !supabaseServiceRoleKey)) {
    return null;
  }

  const client = supabaseServiceRoleKey
    ? createSupabaseAdminClient()
    : createSupabaseAnonClient();

  const { data, error } = await client.auth.getUser(token);
  if (error || !data?.user?.id) {
    return null;
  }

  const db = await getDb();
  const rows = await db
    .select({
      profileId: adminProfiles.id,
      displayName: adminProfiles.displayName,
      email: adminProfiles.email,
      isActive: adminProfiles.isActive,
      roleSlug: adminRoles.slug
    })
    .from(adminProfiles)
    .innerJoin(adminRoles, eq(adminProfiles.roleId, adminRoles.id))
    .where(eq(adminProfiles.authUserId, data.user.id))
    .limit(1);

  if (!rows.length || !rows[0].isActive) {
    return null;
  }

  return {
    authUserId: data.user.id,
    email: rows[0].email || data.user.email || '',
    profileId: rows[0].profileId,
    roleSlug: rows[0].roleSlug,
    displayName: rows[0].displayName
  };
}
