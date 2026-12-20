"use client";

import { useProfileStore } from "@/lib/state/profileStore";
import { OptionButton } from "@/components/wizard/OptionButton";

const SERVICE_FORMATS = [
  { value: "standalone_store", label: "Standalone store", description: "Dedicated retail shopfront" },
  { value: "spa_treatment_counter", label: "Spa / treatment counter", description: "In-person spa, salon, or treatment services" },
  { value: "franchise_kiosk", label: "Franchise kiosk", description: "Small-footprint mall counter or kiosk" },
  { value: "ecommerce_pickup", label: "E-commerce + pickup", description: "Online-first with a physical collection point" },
] as const;

const PRODUCT_CATEGORIES = [
  { value: "skincare", label: "Skincare" },
  { value: "haircare", label: "Haircare" },
  { value: "cosmetics_makeup", label: "Cosmetics & makeup" },
  { value: "spa_wellness_services", label: "Spa & wellness services" },
] as const;

export function SectorStep() {
  const { sector, home_market, service_format, product_category, setField } = useProfileStore();

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-lg font-semibold">Tell us about your business</h2>
        <p className="mt-1 text-sm text-ink-muted">
          This prototype models the beauty & personal care sector in depth. Other sectors can be
          selected but will show limited data.
        </p>
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium">Sector</label>
        <div className="grid gap-2 sm:grid-cols-2">
          <OptionButton
            label="Beauty & Personal Care"
            description="Skincare, haircare, cosmetics, spa & wellness services"
            selected={sector === "beauty_personal_care"}
            onClick={() => setField("sector", "beauty_personal_care")}
          />
          <OptionButton
            label="Other sector"
            description="Not yet modeled in this prototype"
            selected={sector === "other"}
            onClick={() => setField("sector", "other")}
          />
        </div>
      </div>

      <div>
        <label htmlFor="home_market" className="mb-2 block text-sm font-medium">
          Home market
        </label>
        <input
          id="home_market"
          type="text"
          value={home_market}
          onChange={(e) => setField("home_market", e.target.value)}
          className="w-full rounded-md border border-hairline bg-paper-raised px-3 py-2 text-sm focus:border-marine focus:outline-none"
          placeholder="e.g. Malaysia"
        />
      </div>

      {sector === "beauty_personal_care" && (
        <>
          <div>
            <label className="mb-2 block text-sm font-medium">Service format</label>
            <div className="grid gap-2 sm:grid-cols-2">
              {SERVICE_FORMATS.map((f) => (
                <OptionButton
                  key={f.value}
                  label={f.label}
                  description={f.description}
                  selected={service_format === f.value}
                  onClick={() => setField("service_format", f.value)}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Product / service category</label>
            <div className="grid gap-2 sm:grid-cols-2">
              {PRODUCT_CATEGORIES.map((c) => (
                <OptionButton
                  key={c.value}
                  label={c.label}
                  selected={product_category === c.value}
                  onClick={() => setField("product_category", c.value)}
                />
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export function isSectorStepValid(state: {
  sector: string | null;
  home_market: string;
  service_format: string | null;
  product_category: string | null;
}): boolean {
  if (state.sector === null || state.home_market.trim().length === 0) return false;
  if (state.sector === "beauty_personal_care" && (state.service_format === null || state.product_category === null)) return false;
  return true;
}
