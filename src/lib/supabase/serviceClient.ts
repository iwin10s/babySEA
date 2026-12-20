import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

/**
 * Service-role client — SUPABASE_SECRET_KEY, full table access, bypasses RLS entirely.
 * This is the ONLY client allowed to query business_profiles / assessments / chat_messages.
 *
 * Because RLS is deliberately off, this client is NOT a tenant boundary by itself — every
 * caller (see src/lib/db/*.ts) MUST filter by user_id explicitly on every query, using a
 * user id obtained from an authenticated session (serverClient.ts), never from client input.
 *
 * The `server-only` import makes any accidental client-component import a build error,
 * so the secret key can never end up in a browser bundle.
 */
export function createServiceClient() {
  return createSupabaseClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
