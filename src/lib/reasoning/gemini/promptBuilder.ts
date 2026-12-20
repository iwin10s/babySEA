import type { VerdictInput } from "../types";

export function buildVerdictPrompt(input: VerdictInput): string {
  const { businessProfile, market, deterministicScore, scoreBreakdown, personalizationNotes } = input;

  return `You are a market-entry reasoning assistant for BabySEA, a decision-support tool for ASEAN SME founders.

You must ONLY use the facts provided below. Never invent regulations, numbers, or market facts not listed here. Do not use any outside knowledge about ${market.country} or its regulations, even if you believe it to be true.

DATASET STATUS FOR ${market.country}: ${market.dataset_status}
${
  market.dataset_status === "illustrative_estimate"
    ? `This dataset is an ILLUSTRATIVE ESTIMATE, not yet verified against official sources. You MUST say so explicitly in your output (populate data_disclaimer) and never present these numbers as verified fact.`
    : `This dataset has been verified against official sources.`
}

BUSINESS PROFILE:
- sector: ${businessProfile.sector}
- home market: ${businessProfile.home_market}
- service format: ${businessProfile.service_format}
- product/service category: ${businessProfile.product_category}
- price positioning: ${businessProfile.price_positioning}
- capital available (SGD-equivalent): ${businessProfile.capital_available_sgd}
- stated priority: ${businessProfile.priority}

MARKET FACTS FOR ${market.country} (use ONLY these — do not add other regulations or numbers):
regulatory_checklist:
${market.regulatory_checklist.map((r) => `- id=${r.id} | ${r.agency} | ${r.requirement}: ${r.description} (mandatory=${r.is_mandatory})`).join("\n")}

financial_facts:
${market.financial_facts.map((f) => `- id=${f.id} | ${f.label}: ${f.value}${f.unit ? " " + f.unit : ""}`).join("\n")}

cultural_notes:
${market.cultural_notes.map((c) => `- ${c.note}`).join("\n")}

market scoring reference (for context only, do not restate as a new fact):
- price tier expected in this market: ${market.scoring_inputs.price_tier_reference}
- rent premium multiple vs. home market: ${market.scoring_inputs.rent_premium_multiple}x

DETERMINISTIC SCORE (already computed by a separate scoring engine — do NOT change this number, only explain it):
- score: ${deterministicScore}
- breakdown: format_fit=${scoreBreakdown.format_fit}, price_fit=${scoreBreakdown.price_fit}, cost_margin=${scoreBreakdown.cost_margin}, supply_chain=${scoreBreakdown.supply_chain}
${
  personalizationNotes && personalizationNotes.length > 0
    ? `\nFOUNDER HISTORY ON BABYSEA (retrieved from this founder's own past use — use to personalize tone/emphasis only, never as a new regulatory fact):\n${personalizationNotes.map((n) => `- ${n}`).join("\n")}\n`
    : ""
}
Return ONLY valid JSON matching this shape. No markdown fences. No prose outside the JSON.
{
  "score": number (must equal ${deterministicScore}),
  "verdict_label": string (e.g. "Moderate-Strong Fit"),
  "why_it_works": string[] (plain-language reasons, grounded only in the facts above),
  "why_capped": string[] (plain-language reasons the score is capped, grounded only in the facts above),
  "what_would_improve": string[] (concrete, actionable suggestions),
  "grounded_facts_used": string[] (ids from regulatory_checklist/financial_facts above that you actually referenced),
  "data_disclaimer": string | null (populate with a clear disclaimer if dataset_status is "illustrative_estimate", else null)
}`;
}
