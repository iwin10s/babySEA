"use client";

import { useProfileStore } from "@/lib/state/profileStore";
import { OptionButton } from "@/components/wizard/OptionButton";

const PRIORITIES = [
  { value: "fastest_time_to_market", label: "Fastest time to market", description: "Get operating as quickly as possible" },
  { value: "lowest_cost", label: "Lowest cost of entry", description: "Minimize upfront capital exposure" },
  { value: "largest_market", label: "Largest addressable market", description: "Maximize long-run demand potential" },
  { value: "easiest_regulation", label: "Easiest regulatory path", description: "Minimize licensing/compliance complexity" },
] as const;

export function PriorityStep() {
  const { priority, setField } = useProfileStore();

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-lg font-semibold">What matters most for this expansion?</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Pick the single priority that should carry the most weight in market matching.
        </p>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {PRIORITIES.map((p) => (
          <OptionButton
            key={p.value}
            label={p.label}
            description={p.description}
            selected={priority === p.value}
            onClick={() => setField("priority", p.value)}
          />
        ))}
      </div>
    </div>
  );
}

export function isPriorityStepValid(state: { priority: string | null }): boolean {
  return state.priority !== null;
}
