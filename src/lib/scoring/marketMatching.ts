import type { MarketDataset } from "@/lib/data/schema";
import { FX_TO_SGD, MARKET_MATCH_WEIGHTS, PRIORITY_ALIGNMENT_TABLE } from "./weights";
import type { BusinessProfile, FactorBreakdown, MarketMatchResult } from "./types";

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function sectorFitScore(profile: BusinessProfile, market: MarketDataset): number {
  if (profile.sector === "beauty_personal_care" && market.sector === "Beauty & Personal Care") return 100;
  return 10; // not modeled in this prototype
}

function capitalFitScore(profile: BusinessProfile, market: MarketDataset): number {
  const marketMinCapitalSgd = market.scoring_inputs.estimated_min_capital * (FX_TO_SGD[market.currency] ?? 1);
  if (marketMinCapitalSgd <= 0) return 100;
  return clamp((profile.capital_available_sgd / marketMinCapitalSgd) * 100, 0, 100);
}

function priorityAlignmentScore(profile: BusinessProfile, market: MarketDataset): number {
  return PRIORITY_ALIGNMENT_TABLE[profile.priority]?.[market.market_id] ?? 50;
}

function timeToMarketScore(market: MarketDataset): number {
  const weeks = market.scoring_inputs.time_to_market_weeks;
  if (weeks <= 8) return 100;
  if (weeks >= 26) return 0;
  return clamp(100 - ((weeks - 8) / (26 - 8)) * 100, 0, 100);
}

export function scoreMarketMatch(profile: BusinessProfile, market: MarketDataset): MarketMatchResult {
  const factors: Array<[string, number, number]> = [
    ["Sector Fit", MARKET_MATCH_WEIGHTS.sectorFit, sectorFitScore(profile, market)],
    ["Capital Fit", MARKET_MATCH_WEIGHTS.capitalFit, capitalFitScore(profile, market)],
    ["Priority Alignment", MARKET_MATCH_WEIGHTS.priorityAlignment, priorityAlignmentScore(profile, market)],
    ["Regulatory Ease", MARKET_MATCH_WEIGHTS.regulatoryEase, market.scoring_inputs.regulatory_ease_score],
    ["Cost of Entry", MARKET_MATCH_WEIGHTS.costOfEntry, 100 - market.scoring_inputs.cost_index],
    ["Time to Market", MARKET_MATCH_WEIGHTS.timeToMarket, timeToMarketScore(market)],
  ];

  const breakdown: FactorBreakdown[] = factors.map(([factor, weight, rawScore]) => ({
    factor,
    weight,
    rawScore,
    weightedContribution: weight * rawScore,
  }));

  const score = Math.round(breakdown.reduce((sum, f) => sum + f.weightedContribution, 0));

  return {
    market_id: market.market_id,
    country: market.country,
    dataset_status: market.dataset_status,
    score,
    breakdown,
  };
}

export function rankMarkets(profile: BusinessProfile, markets: MarketDataset[]): MarketMatchResult[] {
  return markets
    .map((market) => scoreMarketMatch(profile, market))
    .sort((a, b) => b.score - a.score);
}
