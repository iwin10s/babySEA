import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PROTECTED_PREFIXES = ["/wizard", "/results", "/compare", "/market", "/onboarding", "/dashboard"];

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => supabaseResponse.cookies.set(name, value, options));
      },
    },
  });

  // IMPORTANT: do not add logic between createServerClient and auth.getUser() —
  // it revalidates the session token, and skipping it can randomly log users out.
  //
  // TEMPORARY DEMO-MODE FAIL-OPEN: Supabase is currently down upstream. If the auth check
  // itself can't be reached, we let the request through instead of hard-blocking every
  // protected route — most of the app (wizard/results/compare/market/etc.) doesn't actually
  // read/write Supabase data, so it's still fully demoable even while auth is unreachable.
  // Remove this try/catch once Supabase is back and this should hard-fail closed again.
  let user = null;
  try {
    const {
      data: { user: fetchedUser },
    } = await supabase.auth.getUser();
    user = fetchedUser;
  } catch (err) {
    console.warn("[middleware] Supabase auth check failed — failing open for demo purposes:", err);
    return supabaseResponse;
  }

  const pathname = request.nextUrl.pathname;
  const isProtected = PROTECTED_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  if (isProtected && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("redirectTo", pathname);
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
