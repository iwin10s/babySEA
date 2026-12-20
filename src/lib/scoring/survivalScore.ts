import type { MarketDataset, PricePositioning } from "@/lib/data/schema";
import { FX_TO_SGD, PRICE_TIER_ORDER, SURVIVAL_SCORE_WEIGHTS } from "./weights";
import type { BusinessProfile, SurvivalScoreBreakdown } from "./types";

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function priceTierIndex(tier: PricePositioning): number {
  return PRICE_TIER_ORDER.indexOf(tier);
}

/** Positive diff = business is under-positioned relative to the market's expected tier. */
export function priceTierDiff(businessTier: PricePositioning, marketTier: PricePositioning): number {
  return priceTierIndex(marketTier) - priceTierIndex(businessTier);
}

function pricePositioningFit(businessTier: PricePositioning, marketTier: PricePositioning): number {
  const diff = priceTierDiff(businessTier, marketTier);
  if (diff <= 0) return 92; // at or above the market's expected tier
  if (diff === 1) return 50; // one tier under
  if (diff === 2) return 25; // two tiers under
  return 15; // three tiers under
}

function costMarginAdequacy(
  rentPremiumMultiple: number,
  priceDiff: number,
  capitalAvailableSgd: number,
  estimatedMinCapitalLocal: number,
  currency: string,
): number {
  const rentPenalty = (rentPremiumMultiple - 1) * 10;
  const underPricingPenalty = Math.max(priceDiff, 0) * 6;
  const marketMinCapitalSgd = estimatedMinCapitalLocal * (FX_TO_SGD[currency] ?? 1);
  const capitalCushion = marketMinCapitalSgd > 0 ? capitalAvailableSgd / marketMinCapitalSgd : 1;
  const cushionAdjustment = (clamp(capitalCushion, 0, 1.5) - 1) * 10;

  return clamp(90 - rentPenalty - underPricingPenalty + cushionAdjustment, 0, 100);
}

export function scoreSurvival(profile: BusinessProfile, market: MarketDataset): SurvivalScoreBreakdown {
  const format_fit = market.scoring_inputs.format_culture_fit[profile.service_format] ?? 50;
  const priceDiff = priceTierDiff(profile.price_positioning, market.scoring_inputs.price_tier_reference);
  const price_fit = pricePositioningFit(profile.price_positioning, market.scoring_inputs.price_tier_reference);
  const cost_margin = costMarginAdequacy(
    market.scoring_inputs.rent_premium_multiple,
    priceDiff,
    profile.capital_available_sgd,
    market.scoring_inputs.estimated_min_capital,
    market.currency,
  );
  const supply_chain = market.scoring_inputs.supply_chain_continuity;

  const total = Math.round(
    SURVIVAL_SCORE_WEIGHTS.formatCultureFit * format_fit +
      SURVIVAL_SCORE_WEIGHTS.pricePositioningFit * price_fit +
      SURVIVAL_SCORE_WEIGHTS.costMarginAdequacy * cost_margin +
      SURVIVAL_SCORE_WEIGHTS.supplyChainContinuity * supply_chain,
  );

  return { format_fit, price_fit, cost_margin, supply_chain, total };
}
