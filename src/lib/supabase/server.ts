import 'server-only';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { getAdminSupabaseEnv, getPublicSupabaseEnv } from '@/lib/supabase/env';

/**
 * Server-side Supabase client using the public anon key (subject to RLS).
 */
export function getSupabasePublicClient(): SupabaseClient | null {
  const env = getPublicSupabaseEnv();
  if (!env) {
    return null;
  }

  return createClient(env.url, env.anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

/**
 * SERVER-ONLY privileged Supabase client using SUPABASE_SERVICE_ROLE_KEY.
 * Must NEVER be imported into Client Components or exposed in responses/logs.
 */
export function getSupabaseAdminClient(): SupabaseClient | null {
  const env = getAdminSupabaseEnv();
  if (!env) {
    return null;
  }

  return createClient(env.url, env.serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
