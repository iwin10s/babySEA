import { describe, expect, it } from "vitest";
import { scoreSurvival } from "./survivalScore";
import { getMarketDataset } from "@/lib/data/loader";
import type { BusinessProfile } from "./types";

function baseProfile(overrides: Partial<BusinessProfile> = {}): BusinessProfile {
  return {
    sector: "beauty_personal_care",
    home_market: "Malaysia",
    service_format: "standalone_store",
    product_category: "skincare",
    price_positioning: "premium",
    capital_available_sgd: 120000,
    monthly_revenue_sgd: 25000,
    priority: "fastest_time_to_market",
    ...overrides,
  };
}

describe("scoreSurvival", () => {
  it("stays within 0-100 bounds", () => {
    const singapore = getMarketDataset("sg-beauty");
    const result = scoreSurvival(baseProfile(), singapore);
    expect(result.total).toBeGreaterThanOrEqual(0);
    expect(result.total).toBeLessThanOrEqual(100);
  });

  it("scores a price tier matching the market's reference higher than one two tiers under", () => {
    const singapore = getMarketDataset("sg-beauty"); // price_tier_reference: "premium"

    const matched = scoreSurvival(baseProfile({ price_positioning: "premium" }), singapore);
    const underPriced = scoreSurvival(baseProfile({ price_positioning: "value" }), singapore);

    expect(matched.price_fit).toBeGreaterThan(underPriced.price_fit);
    expect(matched.total).toBeGreaterThan(underPriced.total);
  });

  it("gives a lower cost/margin score in a market with a higher rent premium multiple, all else equal", () => {
    const singapore = getMarketDataset("sg-beauty"); // rent_premium_multiple: 4.2 (verified)
    const vietnam = getMarketDataset("vn-beauty"); // rent_premium_multiple: 1.2 (illustrative)

    const profile = baseProfile({ price_positioning: singapore.scoring_inputs.price_tier_reference });
    const sgResult = scoreSurvival(profile, singapore);
    const vnResult = scoreSurvival({ ...profile, price_positioning: vietnam.scoring_inputs.price_tier_reference }, vietnam);

    expect(sgResult.cost_margin).toBeLessThan(vnResult.cost_margin);
  });

  it("uses the market's format_culture_fit value directly for format_fit", () => {
    const singapore = getMarketDataset("sg-beauty");
    const result = scoreSurvival(baseProfile({ service_format: "standalone_store" }), singapore);
    expect(result.format_fit).toBe(singapore.scoring_inputs.format_culture_fit.standalone_store);
  });
});
