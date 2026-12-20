import type { Priority } from "./types";

/**
 * Market Matching weights — ranks SG/TH/VN for a business profile.
 * Capital Fit and Priority Alignment are weighted highest (0.20 each) since they're
 * what the founder directly controls/cares about; Sector Fit is capped lower (0.15)
 * since this prototype only models beauty & personal care (near-binary); cost/regulation/
 * timeline share the remainder evenly since none structurally dominates the others.
 */
export const MARKET_MATCH_WEIGHTS = {
  sectorFit: 0.15,
  capitalFit: 0.2,
  priorityAlignment: 0.2,
  regulatoryEase: 0.15,
  costOfEntry: 0.15,
  timeToMarket: 0.15,
} as const;

/**
 * Survival Verdict weights — scores the SME's actual business model against ONE market.
 * Regulatory ease is deliberately excluded here: it belongs to Market Matching, not the
 * scenario test, which should turn only on format fit, price positioning, cost/margin, and
 * supply chain — keeping the two engines' scores conceptually distinct.
 */
export const SURVIVAL_SCORE_WEIGHTS = {
  formatCultureFit: 0.3,
  pricePositioningFit: 0.3,
  costMarginAdequacy: 0.25,
  supplyChainContinuity: 0.15,
} as const;

/**
 * Illustrative approximate FX rates used ONLY as an internal scoring conversion so
 * capital (captured once, in SGD-equivalent, during profiling) can be compared against
 * each market's local-currency capital threshold. Never displayed to the user as a fact.
 */
export const FX_TO_SGD: Record<string, number> = {
  SGD: 1,
  THB: 0.037,
  VND: 0.000054,
};

/** Per-market strength for each stated founder priority (0-100). */
export const PRIORITY_ALIGNMENT_TABLE: Record<Priority, Record<string, number>> = {
  fastest_time_to_market: { "sg-beauty": 58, "th-beauty": 40, "vn-beauty": 32 },
  lowest_cost: { "sg-beauty": 20, "th-beauty": 48, "vn-beauty": 58 },
  largest_market: { "sg-beauty": 42, "th-beauty": 82, "vn-beauty": 88 },
  easiest_regulation: { "sg-beauty": 68, "th-beauty": 52, "vn-beauty": 48 },
};

export const PRICE_TIER_ORDER = ["value", "mid", "premium", "specialty"] as const;
