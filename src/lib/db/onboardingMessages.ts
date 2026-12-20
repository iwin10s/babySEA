import "server-only";
import { createServiceClient } from "@/lib/supabase/serviceClient";
import type { ChatMessage } from "@/lib/reasoning/types";

export interface OnboardingMessageRow {
  id: string;
  user_id: string;
  onboarding_profile_id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
}

export async function createOnboardingMessageForUser(userId: string, onboardingProfileId: string, message: ChatMessage): Promise<void> {
  const supabase = createServiceClient();
  const { error } = await supabase
    .from("onboarding_messages")
    .insert({ user_id: userId, onboarding_profile_id: onboardingProfileId, role: message.role, content: message.content });
  if (error) throw error;
}

export async function listOnboardingMessagesForUser(userId: string, onboardingProfileId: string): Promise<OnboardingMessageRow[]> {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("onboarding_messages")
    .select("*")
    .eq("user_id", userId)
    .eq("onboarding_profile_id", onboardingProfileId)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data as OnboardingMessageRow[];
}
