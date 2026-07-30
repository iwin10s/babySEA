import type { MarketDataset } from "@/lib/data/schema";
import { VerdictResponseZodSchema, type GeminiVerdictResponse } from "./responseSchema";

function stripCodeFences(raw: string): string {
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenceMatch ? fenceMatch[1] : trimmed;
}

/**
 * Third guard against hallucination on top of validation: rejects any grounded_facts_used
 * id that doesn't actually exist in the dataset we gave the model.
 */
function validateGroundedFacts(response: GeminiVerdictResponse, market: MarketDataset): void {
  const knownIds = new Set([
    ...market.regulatory_checklist.map((r) => r.id),
    ...market.financial_facts.map((f) => f.id),
  ]);
  const unknown = response.grounded_facts_used.filter((id) => !knownIds.has(id));
  if (unknown.length > 0) {
    throw new Error(`Gemini referenced unknown fact ids: ${unknown.join(", ")}`);
  }
}

export function parseAndValidate(raw: string, market: MarketDataset): GeminiVerdictResponse {
  const stripped = stripCodeFences(raw);
  const obj = JSON.parse(stripped);
  const parsed = VerdictResponseZodSchema.parse(obj);
  validateGroundedFacts(parsed, market);
  return parsed;
}
