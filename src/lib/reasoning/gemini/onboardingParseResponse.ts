import { OnboardingGeminiResponseZodSchema, type OnboardingGeminiResponse } from "./onboardingResponseSchema";

function stripCodeFences(raw: string): string {
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenceMatch ? fenceMatch[1] : trimmed;
}

export function parseAndValidateOnboarding(raw: string): OnboardingGeminiResponse {
  const stripped = stripCodeFences(raw);
  const obj = JSON.parse(stripped);
  return OnboardingGeminiResponseZodSchema.parse(obj);
}
