import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/serverClient";
import { NewBusinessProfileSchema, createBusinessProfileForUser, listBusinessProfilesForUser } from "@/lib/db/businessProfiles";

/**
 * Demo/proof route for the tenant-isolation pattern: identify the user from their
 * session cookie (never trust a client-supplied user id), then read/write only that
 * user's rows via the service-role data-access layer. The browser never talks to
 * Supabase directly for this data.
 */

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const profiles = await listBusinessProfilesForUser(user.id);
  return NextResponse.json({ profiles });
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const result = NewBusinessProfileSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: "Invalid business profile", details: result.error.issues }, { status: 400 });
  }

  const profile = await createBusinessProfileForUser(user.id, result.data);
  return NextResponse.json({ profile }, { status: 201 });
}
