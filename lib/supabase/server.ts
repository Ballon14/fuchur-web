import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/types/database.types";

export function getSupabaseServerEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return { url, key, serviceRoleKey, isConfigured: Boolean(url && key) };
}

export async function createClient() {
  const { url, key } = getSupabaseServerEnv();
  if (!url || !key) {
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient<Database>(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Server Component — cookies can't be mutated here
        }
      },
    },
  });
}

export function createPublicClient() {
  const { url, key } = getSupabaseServerEnv();
  if (!url || !key) {
    return null;
  }

  return createServerClient<Database>(url, key, {
    cookies: { getAll: () => [], setAll: () => {} },
    auth: { persistSession: false },
  });
}

export function createAdminClient() {
  const { url, serviceRoleKey } = getSupabaseServerEnv();
  if (!url || !serviceRoleKey) {
    return null;
  }

  return createServerClient<Database>(url, serviceRoleKey, {
    cookies: { getAll: () => [], setAll: () => {} },
    auth: { persistSession: false },
  });
}
