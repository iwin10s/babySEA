import { describe, expect, it } from "vitest";
import { scoreSurvival } from "./survivalScore";
import { getMarketDataset } from "@/lib/data/loader";
import type { BusinessProfile } from "./types";

describe("scoreSurvival calibration", () => {
  it("reproduces the spec's worked example (~72/100) for a café chain entering Singapore", () => {
    const singapore = getMarketDataset("sg-fnb");

    const profile: BusinessProfile = {
      sector: "fnb",
      home_market: "Malaysia",
      format: "cafe",
      price_tier: "premium", // one tier under Singapore's "specialty" reference
      capital_available_sgd: singapore.scoring_inputs.estimated_min_capital, // no cushion, no shortfall
      monthly_revenue_sgd: 40000,
      priority: "fastest_time_to_market",
    };

    const result = scoreSurvival(profile, singapore);

    expect(result.total).toBeGreaterThanOrEqual(70);
    expect(result.total).toBeLessThanOrEqual(74);
  });
});
