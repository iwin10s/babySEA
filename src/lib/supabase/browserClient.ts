import { createBrowserClient } from "@supabase/ssr";

/**
 * Browser-safe client — publishable key only. Used ONLY for auth (sign in/up/out)
 * and reading the current session client-side. Never query data tables (business_profiles,
 * assessments, chat_messages) through this client: RLS is deliberately off, so a browser-side
 * query would return every user's rows. All data access goes through server-side API routes.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
