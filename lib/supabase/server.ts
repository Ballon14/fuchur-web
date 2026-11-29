import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { auth } from "@clerk/nextjs/server";
import type { Database } from "@/types/database.types";

export function getSupabaseServerEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return { url, key, serviceRoleKey, isConfigured: Boolean(url && key) };
}

export function createPublicClient() {
  const { url, key } = getSupabaseServerEnv();
  if (!url || !key) return null;

  return createSupabaseClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function createAdminClient() {
  const { url, serviceRoleKey } = getSupabaseServerEnv();
  if (!url || !serviceRoleKey) return null;

  return createSupabaseClient<Database>(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * Returns a server-side Supabase client authenticated for the current Clerk user.
 * Uses SUPABASE_SERVICE_ROLE_KEY if set (after server-side Clerk verification),
 * otherwise passes the Clerk session JWT via accessToken for Supabase Third-Party Auth RLS.
 */
export async function createClient() {
  const { url, key, serviceRoleKey } = getSupabaseServerEnv();
  if (!url || !key) return null;

  if (serviceRoleKey) {
    return createAdminClient();
  }

  return createSupabaseClient<Database>(url, key, {
    accessToken: async () => {
      const session = await auth();
      return (await session.getToken()) ?? null;
    },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
