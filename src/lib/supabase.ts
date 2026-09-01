import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Supabase access.
 *
 * Two clients, and the distinction matters:
 *
 * - `getPublicClient()` uses the anon key. It can only read rows that RLS marks
 *   published (migration 0002). It has no insert grant anywhere. Safe for reads
 *   during static generation.
 *
 * - `getAdminClient()` uses the service role key and bypasses RLS entirely. It is
 *   the only way a lead is written. This module is `server-only`, so importing it
 *   into a client component is a build error rather than a leaked key.
 *
 * Both return `null` when the environment is not configured, so the site builds and
 * renders its static pages before the database exists. Callers fall back to the
 * seed data in `data/fallback.ts`. Once Supabase is provisioned, that fallback and
 * this null-handling can go.
 */

let publicClient: SupabaseClient | null = null;
let adminClient: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

export function getPublicClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;

  publicClient ??= createClient(url, key, {
    auth: { persistSession: false },
  });
  return publicClient;
}

export function getAdminClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;

  adminClient ??= createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return adminClient;
}

/**
 * Admin client that throws rather than returning null.
 *
 * Used on write paths, where silently doing nothing would lose a sales lead. A
 * misconfigured environment must fail loudly.
 */
export function requireAdminClient(): SupabaseClient {
  const client = getAdminClient();
  if (!client) {
    throw new Error(
      "Supabase is not configured. NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required to record enquiries.",
    );
  }
  return client;
}
