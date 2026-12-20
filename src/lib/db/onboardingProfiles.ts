import "server-only";
import { createServiceClient } from "@/lib/supabase/serviceClient";
import type { OnboardingProfileFields } from "@/lib/onboarding/types";

export interface OnboardingProfileRow extends OnboardingProfileFields {
  id: string;
  user_id: string;
  status: "in_progress" | "completed";
  source_url: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Every function here takes `userId` explicitly and filters by it — this module IS the
 * tenant-isolation boundary, since onboarding_profiles has RLS disabled. Callers must
 * always source `userId` from an authenticated session (serverClient.ts), never from
 * client-supplied input.
 */

export async function createOnboardingProfileForUser(userId: string): Promise<OnboardingProfileRow> {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("onboarding_profiles")
    .insert({ user_id: userId })
    .select("*")
    .single();

  if (error) throw error;
  return data as OnboardingProfileRow;
}

export async function getLatestCompletedOnboardingProfileForUser(userId: string): Promise<OnboardingProfileRow | null> {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("onboarding_profiles")
    .select("*")
    .eq("user_id", userId)
    .eq("status", "completed")
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data as OnboardingProfileRow | null;
}

export async function getOnboardingProfileForUser(userId: string, id: string): Promise<OnboardingProfileRow | null> {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("onboarding_profiles")
    .select("*")
    .eq("user_id", userId)
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return data as OnboardingProfileRow | null;
}

export async function updateOnboardingProfileForUser(
  userId: string,
  id: string,
  fields: Partial<OnboardingProfileFields>,
  opts: { isConfirmed: boolean; sourceUrl?: string },
): Promise<OnboardingProfileRow> {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("onboarding_profiles")
    .update({
      ...fields,
      ...(opts.sourceUrl ? { source_url: opts.sourceUrl } : {}),
      ...(opts.isConfirmed ? { status: "completed" } : {}),
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId)
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw error;
  return data as OnboardingProfileRow;
}
