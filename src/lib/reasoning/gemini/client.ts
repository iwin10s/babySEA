import { GoogleGenAI, type GenerateContentConfig } from "@google/genai";
import { GEMINI_RESPONSE_SCHEMA } from "./responseSchema";
import { ONBOARDING_GEMINI_RESPONSE_SCHEMA } from "./onboardingResponseSchema";

// "-latest" alias rather than a pinned version: pinned Gemini model IDs get hard-deprecated
// for new API keys over time (e.g. gemini-2.5-flash started 404ing as of mid-2026).
const MODEL = "gemini-flash-latest";
// Current "-latest" flash models default to extended internal reasoning (a `thinkingBudget`
// of 0 is rejected outright), which blew well past our original 8s demo-latency budget.
// A small nonzero budget keeps responses fast and predictable for a live pitch.
const THINKING_BUDGET = 128;
const TIMEOUT_MS = 12000;

async function generate(prompt: string, config: Omit<GenerateContentConfig, "abortSignal">): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set");
  }

  const ai = new GoogleGenAI({ apiKey });
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: { ...config, thinkingConfig: { thinkingBudget: THINKING_BUDGET }, abortSignal: controller.signal },
    });

    const text = response.text;
    if (!text) {
      throw new Error("Gemini returned an empty response");
    }
    return text;
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Calls Gemini with controlled JSON generation (Survival Verdict). Throws on missing
 * key, network/HTTP error, or timeout — callers are expected to catch and fall back,
 * never to surface this error directly to the user.
 */
export async function callGemini(prompt: string): Promise<string> {
  return generate(prompt, {
    responseMimeType: "application/json",
    responseSchema: GEMINI_RESPONSE_SCHEMA,
    temperature: 0.4,
  });
}

/**
 * Calls Gemini for a plain-text, grounded chat reply (no JSON schema — chat answers
 * are free-form prose). Same failure semantics as callGemini: throws, never fallbacks itself.
 */
export async function callGeminiText(prompt: string): Promise<string> {
  return generate(prompt, { temperature: 0.4 });
}

/**
 * Calls Gemini with controlled JSON generation for a single onboarding-chat turn (next
 * question + extracted field updates). Same failure semantics as callGemini.
 */
export async function callGeminiOnboarding(prompt: string): Promise<string> {
  return generate(prompt, {
    responseMimeType: "application/json",
    responseSchema: ONBOARDING_GEMINI_RESPONSE_SCHEMA,
    temperature: 0.4,
  });
}
