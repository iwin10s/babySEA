import type { BusinessProfile } from "@/lib/scoring/types";
import type { WizardState } from "./profileStore";

export function toBusinessProfile(state: WizardState): BusinessProfile | null {
  if (
    state.sector === null ||
    state.monthly_revenue_sgd === null ||
    state.capital_available_sgd === null ||
    state.price_positioning === null ||
    state.priority === null
  ) {
    return null;
  }
  // service_format/product_category are only collected in the wizard when
  // sector === "beauty_personal_care" (this prototype's only modeled sector) — for other
  // sectors they're never asked, so don't require them here.
  if (state.sector === "beauty_personal_care" && (state.service_format === null || state.product_category === null)) {
    return null;
  }

  return {
    sector: state.sector,
    home_market: state.home_market,
    service_format: state.service_format ?? "standalone_store",
    product_category: state.product_category ?? "skincare",
    price_positioning: state.price_positioning,
    capital_available_sgd: state.capital_available_sgd,
    monthly_revenue_sgd: state.monthly_revenue_sgd,
    priority: state.priority,
  };
}
