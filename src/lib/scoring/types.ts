import type { BusinessFormat, PriceTier } from "@/lib/data/schema";

export type Priority = "fastest_time_to_market" | "lowest_cost" | "largest_market" | "easiest_regulation";

export type Sector = "fnb" | "other";

export interface BusinessProfile {
  sector: Sector;
  home_market: string;
  format: BusinessFormat;
  price_tier: PriceTier;
  /** Founder-declared, expressed as an SGD-equivalent figure so it can be compared across
   * markets with different local currencies without presenting a "fact" to the user. */
  capital_available_sgd: number;
  monthly_revenue_sgd: number;
  priority: Priority;
}

export interface FactorBreakdown {
  factor: string;
  weight: number;
  rawScore: number;
  weightedContribution: number;
}

export interface MarketMatchResult {
  market_id: string;
  country: string;
  dataset_status: "verified" | "illustrative_estimate";
  score: number;
  breakdown: FactorBreakdown[];
}

export interface SurvivalScoreBreakdown {
  format_fit: number;
  price_fit: number;
  cost_margin: number;
  supply_chain: number;
  total: number;
}
