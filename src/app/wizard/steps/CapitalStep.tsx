"use client";

import { useProfileStore } from "@/lib/state/profileStore";

export function CapitalStep() {
  const { capital_available_sgd, setField } = useProfileStore();

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-lg font-semibold">Capital available for expansion</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Include incorporation, fit-out, deposits, and working capital you could commit to a new market
          entry, expressed in SGD-equivalent.
        </p>
      </div>

      <div>
        <label htmlFor="capital" className="mb-2 block text-sm font-medium">
          Available capital (SGD equivalent)
        </label>
        <input
          id="capital"
          type="number"
          min={0}
          value={capital_available_sgd ?? ""}
          onChange={(e) => setField("capital_available_sgd", e.target.value === "" ? null : Number(e.target.value))}
          className="font-numeric w-full rounded-md border border-hairline bg-paper-raised px-3 py-2 text-sm focus:border-marine focus:outline-none"
          placeholder="e.g. 150000"
        />
      </div>
    </div>
  );
}

export function isCapitalStepValid(state: { capital_available_sgd: number | null }): boolean {
  return state.capital_available_sgd !== null && state.capital_available_sgd >= 0;
}
