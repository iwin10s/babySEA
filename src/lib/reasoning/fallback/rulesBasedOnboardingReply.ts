import { formatProfileSummary } from "@/lib/onboarding/summary";
import { isOnboardingProfileComplete, missingFields, type OnboardingProfileFields } from "@/lib/onboarding/types";
import type { OnboardingChatInput, OnboardingChatOutput } from "../onboardingTypes";

const CANNED_QUESTIONS: Record<keyof OnboardingProfileFields, string> = {
  company_name: "What's your company's name?",
  industry: "What industry are you in?",
  is_cosmetics_industry: "",
  country_of_operation: "What country does your company currently operate in?",
  products_or_services: "What products or services do you offer?",
  company_size_employees: "How many employees does your company have (a range is fine)?",
  annual_revenue_range: "What's your annual revenue, roughly (a range is fine)?",
  current_markets_served: "Which markets do you currently serve?",
  export_experience: "Do you have any export experience — yes or no?",
  target_expansion_country: "Is there a specific country you're looking to expand into? (You can say none for now.)",
  expansion_goals: "What are your goals for this expansion?",
  expansion_budget: "Do you have a budget in mind for this expansion? (Optional — feel free to skip.)",
  npra_registered: "Are your products registered with NPRA?",
  halal_or_gmp_certified: "Do you have Halal or GMP certification?",
  sg_notification_familiarity: "Are you familiar with Singapore's cosmetic notification requirements?",
};

const COSMETICS_KEYWORDS = ["cosmetic", "cosmetics", "makeup", "skincare", "beauty"];
const AFFIRMATIVE_RE = /^(yes|yep|yup|correct|right|that'?s (it|right|correct)|looks good|all good|confirmed?)\b/i;

function applyAnswer(profile: OnboardingProfileFields, field: keyof OnboardingProfileFields, rawAnswer: string): OnboardingProfileFields {
  const next: OnboardingProfileFields = { ...profile };
  const trimmed = rawAnswer.trim();

  if (field === "industry") {
    next.industry = trimmed;
    next.is_cosmetics_industry = COSMETICS_KEYWORDS.some((kw) => trimmed.toLowerCase().includes(kw));
  } else if (field === "current_markets_served") {
    next.current_markets_served = trimmed.split(/,|\band\b/i).map((s) => s.trim()).filter(Boolean);
  } else if (field === "export_experience") {
    next.export_experience = /^y/i.test(trimmed);
  } else if (field === "target_expansion_country" || field === "expansion_budget") {
    next[field] = /^(none|no|n\/a|skip)$/i.test(trimmed) ? null : trimmed;
  } else if (field === "npra_registered" || field === "halal_or_gmp_certified" || field === "sg_notification_familiarity") {
    next[field] = /^y/i.test(trimmed) ? "yes" : /^n/i.test(trimmed) ? "no" : "not_sure";
  } else {
    (next as Record<string, unknown>)[field] = trimmed;
  }
  return next;
}

/**
 * Always-must-work safety net: a deterministic field sequencer, no LLM required. Stores the
 * founder's latest raw answer verbatim (best-effort, no smart parsing) into whichever field
 * was asked last, then asks the next missing field in canonical order. Mirrors the
 * "always works" role of rulesBasedChatReply.ts.
 */
export function rulesBasedOnboardingReply(input: OnboardingChatInput): OnboardingChatOutput {
  const { messages, profileSoFar } = input;
  const lastUserMessage = [...messages].reverse().find((m) => m.role === "user")?.content;

  if (messages.length === 0) {
    return {
      assistantMessage: `Hi! I'd like to learn a bit about your business before we get started. ${CANNED_QUESTIONS.company_name}`,
      fieldUpdates: {},
      isReadyForConfirmation: false,
      isConfirmed: false,
      source: "rules_fallback",
    };
  }

  if (isOnboardingProfileComplete(profileSoFar)) {
    if (lastUserMessage && AFFIRMATIVE_RE.test(lastUserMessage.trim())) {
      return {
        assistantMessage: "Great — your business profile is saved. Thanks for chatting with me!",
        fieldUpdates: {},
        isReadyForConfirmation: true,
        isConfirmed: true,
        source: "rules_fallback",
      };
    }
    return {
      assistantMessage: `${formatProfileSummary(profileSoFar)}\n\nDid I get that right?`,
      fieldUpdates: {},
      isReadyForConfirmation: true,
      isConfirmed: false,
      source: "rules_fallback",
    };
  }

  const remaining = missingFields(profileSoFar);
  const fieldJustAsked = remaining[0];
  const updated = lastUserMessage ? applyAnswer(profileSoFar, fieldJustAsked, lastUserMessage) : profileSoFar;
  const nextField = missingFields(updated)[0];

  if (!nextField) {
    return {
      assistantMessage: `${formatProfileSummary(updated)}\n\nDid I get that right?`,
      fieldUpdates: updated,
      isReadyForConfirmation: true,
      isConfirmed: false,
      source: "rules_fallback",
    };
  }

  return {
    assistantMessage: CANNED_QUESTIONS[nextField],
    fieldUpdates: updated,
    isReadyForConfirmation: false,
    isConfirmed: false,
    source: "rules_fallback",
  };
}
