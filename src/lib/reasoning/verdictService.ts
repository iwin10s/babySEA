import { callGemini } from "./gemini/client";
import { buildVerdictPrompt } from "./gemini/promptBuilder";
import { parseAndValidate } from "./gemini/parseResponse";
import { rulesBasedVerdict } from "./fallback/rulesBasedVerdict";
import type { VerdictInput, VerdictOutput } from "./types";

export async function generateSurvivalVerdict(input: VerdictInput): Promise<VerdictOutput> {
  try {
    const prompt = buildVerdictPrompt(input);
    const raw = await callGemini(prompt);
    const parsed = parseAndValidate(raw, input.market);

    return {
      ...parsed,
      data_disclaimer: parsed.data_disclaimer ?? null,
      // The deterministic score is authoritative — the LLM narrates it, never overrides it.
      score: input.deterministicScore,
      source: "gemini",
    };
  } catch (err) {
    console.warn("[verdictService] Gemini path failed, using rules-based fallback:", err);
    return rulesBasedVerdict(input);
  }
}
