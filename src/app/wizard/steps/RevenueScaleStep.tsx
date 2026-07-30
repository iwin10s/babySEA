"use client";

import { useProfileStore } from "@/lib/state/profileStore";
import { OptionButton } from "@/components/wizard/OptionButton";

const PRICE_TIERS = [
  { value: "value", label: "Value", description: "Budget-focused, lowest local price bracket" },
  { value: "mid", label: "Mid-market", description: "Standard local pricing" },
  { value: "premium", label: "Premium", description: "Above-average pricing for quality/experience" },
  { value: "specialty", label: "Specialty", description: "Top-tier, destination pricing" },
] as const;

export function RevenueScaleStep() {
  const { monthly_revenue_sgd, price_tier, setField } = useProfileStore();

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-lg font-semibold">Current scale &amp; pricing</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Figures are approximate — express your current monthly revenue in SGD-equivalent so it can be
          compared consistently across markets.
        </p>
      </div>

      <div>
        <label htmlFor="monthly_revenue" className="mb-2 block text-sm font-medium">
          Current monthly revenue (SGD equivalent)
        </label>
        <input
          id="monthly_revenue"
          type="number"
          min={0}
          value={monthly_revenue_sgd ?? ""}
          onChange={(e) => setField("monthly_revenue_sgd", e.target.value === "" ? null : Number(e.target.value))}
          className="font-numeric w-full rounded-md border border-hairline bg-paper-raised px-3 py-2 text-sm focus:border-marine focus:outline-none"
          placeholder="e.g. 40000"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium">Current price positioning</label>
        <div className="grid gap-2 sm:grid-cols-2">
          {PRICE_TIERS.map((tier) => (
            <OptionButton
              key={tier.value}
              label={tier.label}
              description={tier.description}
              selected={price_tier === tier.value}
              onClick={() => setField("price_tier", tier.value)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function isRevenueScaleStepValid(state: {
  monthly_revenue_sgd: number | null;
  price_tier: string | null;
}): boolean {
  return state.monthly_revenue_sgd !== null && state.monthly_revenue_sgd >= 0 && state.price_tier !== null;
}
