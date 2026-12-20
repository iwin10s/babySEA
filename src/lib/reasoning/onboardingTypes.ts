import type { OnboardingProfileFields } from "@/lib/onboarding/types";
import type { ChatMessage } from "./types";

export interface OnboardingChatInput {
  /** Full history including the latest user message. */
  messages: ChatMessage[];
  profileSoFar: OnboardingProfileFields;
  /** Server-fetched plain text from a company website the founder pasted, if any. */
  websiteExtract?: string;
  /** Set when a pasted URL failed to fetch — tells the model to acknowledge gracefully, not silently. */
  websiteFetchFailureNote?: string;
}

export interface OnboardingChatOutput {
  assistantMessage: string;
  fieldUpdates: Partial<OnboardingProfileFields>;
  isReadyForConfirmation: boolean;
  isConfirmed: boolean;
  source: "gemini" | "rules_fallback";
}
