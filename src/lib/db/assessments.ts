import "server-only";
import { createServiceClient } from "@/lib/supabase/serviceClient";
import type { VerdictOutput } from "@/lib/reasoning/types";

export interface AssessmentRow {
  id: string;
  user_id: string;
  business_profile_id: string | null;
  market_id: string;
  score: number;
  verdict_label: string;
  why_it_works: string[];
  why_capped: string[];
  what_would_improve: string[];
  grounded_facts_used: string[];
  data_disclaimer: string | null;
  source: "gemini" | "rules_fallback";
  created_at: string;
}

/**
 * Every function here takes `userId` explicitly and filters by it — same tenant-isolation
 * pattern as businessProfiles.ts. `userId` must come from an authenticated session.
 */

export async function createAssessmentForUser(
  userId: string,
  marketId: string,
  verdict: VerdictOutput,
  businessProfileId: string | null = null,
): Promise<void> {
  const supabase = createServiceClient();
  const { error } = await supabase.from("assessments").insert({
    user_id: userId,
    business_profile_id: businessProfileId,
    market_id: marketId,
    score: verdict.score,
    verdict_label: verdict.verdict_label,
    why_it_works: verdict.why_it_works,
    why_capped: verdict.why_capped,
    what_would_improve: verdict.what_would_improve,
    grounded_facts_used: verdict.grounded_facts_used,
    data_disclaimer: verdict.data_disclaimer,
    source: verdict.source,
  });
  if (error) throw error;
}

export async function listRecentAssessmentsForUser(userId: string, limit = 5): Promise<AssessmentRow[]> {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("assessments")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data as AssessmentRow[];
}
