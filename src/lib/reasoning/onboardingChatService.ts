import { buildOnboardingChatPrompt } from "./gemini/onboardingPromptBuilder";
import { callGeminiOnboarding } from "./gemini/client";
import { parseAndValidateOnboarding } from "./gemini/onboardingParseResponse";
import { rulesBasedOnboardingReply } from "./fallback/rulesBasedOnboardingReply";
import type { OnboardingChatInput, OnboardingChatOutput } from "./onboardingTypes";

export async function generateOnboardingChatReply(input: OnboardingChatInput): Promise<OnboardingChatOutput> {
  if (input.messages.length === 0) {
    return rulesBasedOnboardingReply(input);
  }

  try {
    const prompt = buildOnboardingChatPrompt(input);
    const raw = await callGeminiOnboarding(prompt);
    const parsed = parseAndValidateOnboarding(raw);
    return {
      assistantMessage: parsed.assistant_message,
      fieldUpdates: parsed.field_updates,
      isReadyForConfirmation: parsed.is_ready_for_confirmation,
      isConfirmed: parsed.is_confirmed,
      source: "gemini",
    };
  } catch (err) {
    console.warn("[onboardingChatService] Gemini path failed, using rules-based fallback:", err);
    return rulesBasedOnboardingReply(input);
  }
}
