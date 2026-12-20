import type { VerdictInput, VerdictOutput } from "../types";
import type { ServiceFormat } from "@/lib/data/schema";

const SERVICE_FORMAT_LABELS: Record<ServiceFormat, string> = {
  standalone_store: "standalone store",
  spa_treatment_counter: "spa/treatment counter",
  franchise_kiosk: "franchise kiosk",
  ecommerce_pickup: "e-commerce + pickup",
};

function labelForScore(score: number): string {
  if (score >= 85) return "Strong Fit";
  if (score >= 70) return "Moderate-Strong Fit";
  if (score >= 55) return "Moderate Fit";
  if (score >= 40) return "Capped Fit";
  return "Weak Fit";
}

/**
 * Always-must-work safety net for the live demo: builds genuinely varying,
 * fact-grounded prose from the same structured facts and deterministic score
 * the Gemini path would have used. Never throws.
 */
export function rulesBasedVerdict(input: VerdictInput): VerdictOutput {
  const { businessProfile, market, deterministicScore, scoreBreakdown } = input;
  const label = labelForScore(deterministicScore);

  const why_it_works: string[] = [];
  const why_capped: string[] = [];
  const what_would_improve: string[] = [];

  const formatLabel = SERVICE_FORMAT_LABELS[businessProfile.service_format];
  if (scoreBreakdown.format_fit >= 75) {
    why_it_works.push(`Your ${formatLabel} format aligns well with ${market.country}'s established consumption culture.`);
  } else if (scoreBreakdown.format_fit < 55) {
    why_capped.push(`Your ${formatLabel} format is a weaker cultural fit for ${market.country} than other formats.`);
    what_would_improve.push(`Consider whether a different service format would resonate more strongly in ${market.country}.`);
  }

  if (scoreBreakdown.supply_chain >= 75) {
    why_it_works.push(`Your existing supply chain remains largely viable under ${market.country}'s import/customs profile.`);
  } else if (scoreBreakdown.supply_chain < 55) {
    why_capped.push(`Sourcing continuity is a risk in ${market.country} given its import/customs profile relative to your home market.`);
    what_would_improve.push(`Explore local or regional sourcing alternatives to reduce dependence on cross-border supply.`);
  }

  const priceTierLabel = market.scoring_inputs.price_tier_reference;
  if (scoreBreakdown.price_fit >= 80) {
    why_it_works.push(`Your current price point is well matched to ${market.country}'s ${priceTierLabel}-tier beauty & personal care market.`);
  } else if (scoreBreakdown.price_fit < 60) {
    why_capped.push(`Your current price point is under-positioned for ${market.country}'s ${priceTierLabel} tier.`);
    what_would_improve.push(`Reposition pricing upward to better match ${market.country}'s ${priceTierLabel}-tier expectations.`);
  }

  if (scoreBreakdown.cost_margin < 60) {
    why_capped.push(
      `An estimated rent premium of ${market.scoring_inputs.rent_premium_multiple}x versus your home market compresses margin at current pricing.`,
    );
    what_would_improve.push(`Consider a smaller pilot format first to limit fixed-cost exposure while validating demand.`);
  } else if (scoreBreakdown.cost_margin >= 80) {
    why_it_works.push(`Projected margins hold up reasonably well against ${market.country}'s cost structure at current pricing.`);
  }

  if (why_it_works.length === 0) {
    why_it_works.push(`Core fundamentals (format, sourcing) provide a workable, if unremarkable, starting position in ${market.country}.`);
  }
  if (why_capped.length === 0) {
    why_capped.push(`No single factor caps this score heavily — remaining upside is incremental across pricing, cost, and supply chain.`);
  }
  if (what_would_improve.length === 0) {
    what_would_improve.push(`Monitor cost and pricing assumptions as you move from planning into execution.`);
  }

  const grounded_facts_used = [
    ...market.financial_facts.map((f) => f.id),
    ...market.regulatory_checklist.filter((r) => r.is_mandatory).map((r) => r.id),
  ];

  return {
    score: deterministicScore,
    verdict_label: label,
    why_it_works,
    why_capped,
    what_would_improve,
    grounded_facts_used,
    data_disclaimer:
      market.dataset_status === "illustrative_estimate"
        ? `Figures for ${market.country} are illustrative estimates, not yet verified against official sources.`
        : null,
    source: "rules_fallback",
  };
}
