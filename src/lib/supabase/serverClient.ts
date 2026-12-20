import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * Server-side client for Server Components / Route Handlers. Publishable key + the
 * request's cookies — use this ONLY to read the current session (`auth.getUser()`).
 *
 * Do NOT use this client to query business_profiles / assessments / chat_messages.
 * RLS is deliberately disabled on those tables (see the migration), so a valid user
 * session through this client would still return every row, not just the caller's own.
 * Use `createServiceClient()` from `serviceClient.ts` for all data-table access, and
 * always pass the user id from `auth.getUser()` explicitly into the query.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component render — middleware handles session refresh instead.
        }
      },
    },
  });
}
