"use client";

import { useProfileStore } from "@/lib/state/profileStore";
import { OptionButton } from "@/components/wizard/OptionButton";

export function SectorStep() {
  const { sector, home_market, format, setField } = useProfileStore();

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-lg font-semibold">Tell us about your business</h2>
        <p className="mt-1 text-sm text-ink-muted">
          This prototype models the F&B sector in depth. Other sectors can be selected but will show
          limited data.
        </p>
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium">Sector</label>
        <div className="grid gap-2 sm:grid-cols-2">
          <OptionButton
            label="Food & Beverage"
            description="Café, restaurant, quick-service, or food retail"
            selected={sector === "fnb"}
            onClick={() => setField("sector", "fnb")}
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

      {sector === "fnb" && (
        <div>
          <label className="mb-2 block text-sm font-medium">Business format</label>
          <div className="grid gap-2 sm:grid-cols-2">
            <OptionButton
              label="Café"
              description="Sit-down or counter-service café / coffee shop"
              selected={format === "cafe"}
              onClick={() => setField("format", "cafe")}
            />
            <OptionButton
              label="Quick-service"
              description="Fast, high-turnover food service format"
              selected={format === "quick_service"}
              onClick={() => setField("format", "quick_service")}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export function isSectorStepValid(state: {
  sector: string | null;
  home_market: string;
  format: string | null;
}): boolean {
  if (state.sector === null || state.home_market.trim().length === 0) return false;
  if (state.sector === "fnb" && state.format === null) return false;
  return true;
}
