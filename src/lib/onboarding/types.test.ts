import { describe, expect, it } from "vitest";
import { isOnboardingProfileComplete, missingFields, nextMissingField, type OnboardingProfileFields } from "./types";

function coreFilledProfile(overrides: Partial<OnboardingProfileFields> = {}): OnboardingProfileFields {
  return {
    company_name: "Acme Beauty",
    industry: "Logistics",
    country_of_operation: "Malaysia",
    products_or_services: "Freight brokerage",
    company_size_employees: "11-50",
    annual_revenue_range: "1M-5M MYR",
    current_markets_served: ["Malaysia"],
    export_experience: false,
    target_expansion_country: null,
    expansion_goals: "Grow into Singapore",
    expansion_budget: null,
    ...overrides,
  };
}

describe("isOnboardingProfileComplete", () => {
  it("is false when core fields are missing", () => {
    expect(isOnboardingProfileComplete({ company_name: "Acme" })).toBe(false);
  });

  it("is true once all core fields are answered for a non-cosmetics industry", () => {
    expect(isOnboardingProfileComplete(coreFilledProfile())).toBe(true);
  });

  it("treats optional fields (target country, budget) as answered even when explicitly null", () => {
    const profile = coreFilledProfile({ target_expansion_country: null, expansion_budget: null });
    expect(isOnboardingProfileComplete(profile)).toBe(true);
  });

  it("is false for a cosmetics profile missing the cosmetics-only fields", () => {
    const profile = coreFilledProfile({ industry: "Cosmetics", is_cosmetics_industry: true });
    expect(isOnboardingProfileComplete(profile)).toBe(false);
  });

  it("is true for a cosmetics profile once the cosmetics-only fields are answered too", () => {
    const profile = coreFilledProfile({
      industry: "Cosmetics",
      is_cosmetics_industry: true,
      npra_registered: "yes",
      halal_or_gmp_certified: "not_sure",
      sg_notification_familiarity: "no",
    });
    expect(isOnboardingProfileComplete(profile)).toBe(true);
  });
});

describe("missingFields / nextMissingField", () => {
  it("lists fields in canonical order and never includes cosmetics fields for a non-cosmetics profile", () => {
    const missing = missingFields({});
    expect(missing[0]).toBe("company_name");
    expect(missing).not.toContain("npra_registered");
  });

  it("returns null once nothing is missing", () => {
    expect(nextMissingField(coreFilledProfile())).toBeNull();
  });

  it("surfaces cosmetics fields as missing once is_cosmetics_industry is true", () => {
    const profile = coreFilledProfile({ industry: "Cosmetics", is_cosmetics_industry: true });
    expect(missingFields(profile)).toContain("npra_registered");
  });
});
