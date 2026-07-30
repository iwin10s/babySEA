import type { BusinessProfile } from "@/lib/scoring/types";
import type { WizardState } from "./profileStore";

export function toBusinessProfile(state: WizardState): BusinessProfile | null {
  if (
    state.sector === null ||
    state.monthly_revenue_sgd === null ||
    state.capital_available_sgd === null ||
    state.price_tier === null ||
    state.priority === null
  ) {
    return null;
  }
  // format is only collected in the wizard when sector === "fnb" (this prototype's only
  // modeled sector) — for other sectors it's never asked, so don't require it here.
  if (state.sector === "fnb" && state.format === null) {
    return null;
  }

  return {
    sector: state.sector,
    home_market: state.home_market,
    format: state.format ?? "cafe",
    price_tier: state.price_tier,
    capital_available_sgd: state.capital_available_sgd,
    monthly_revenue_sgd: state.monthly_revenue_sgd,
    priority: state.priority,
  };
}
