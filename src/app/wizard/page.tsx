"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useProfileStore } from "@/lib/state/profileStore";
import { Card } from "@/components/ui/Card";
import { SectorStep, isSectorStepValid } from "./steps/SectorStep";
import { RevenueScaleStep, isRevenueScaleStepValid } from "./steps/RevenueScaleStep";
import { CapitalStep, isCapitalStepValid } from "./steps/CapitalStep";
import { PriorityStep, isPriorityStepValid } from "./steps/PriorityStep";

const STEP_COMPONENTS = [SectorStep, RevenueScaleStep, CapitalStep, PriorityStep];

export default function WizardPage() {
  const router = useRouter();
  const state = useProfileStore();
  const [stepIndex, setStepIndex] = useState(0);

  const validators = [isSectorStepValid, isRevenueScaleStepValid, isCapitalStepValid, isPriorityStepValid];
  const isCurrentStepValid = validators[stepIndex](state as never);
  const StepComponent = STEP_COMPONENTS[stepIndex];
  const isLastStep = stepIndex === STEP_COMPONENTS.length - 1;

  function handleContinue() {
    if (isLastStep) {
      router.push("/results");
    } else {
      setStepIndex((i) => i + 1);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 flex gap-1.5">
        {STEP_COMPONENTS.map((_, i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full ${i <= stepIndex ? "bg-marine" : "bg-hairline"}`}
          />
        ))}
      </div>

      <div className="mb-4 text-right">
        <Link href="/onboarding" className="text-sm font-medium text-marine underline underline-offset-2">
          Prefer a conversation? Try the AI onboarding chat &rarr;
        </Link>
      </div>

      <Card className="p-8">
        <StepComponent />

        <div className="mt-10 flex items-center justify-between border-t border-hairline pt-6">
          <button
            type="button"
            onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
            disabled={stepIndex === 0}
            className="text-sm font-medium text-ink-muted disabled:opacity-0"
          >
            &larr; Back
          </button>
          <button
            type="button"
            onClick={handleContinue}
            disabled={!isCurrentStepValid}
            className="rounded-sm bg-amber px-5 py-2 text-sm font-semibold text-marine-dark transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isLastStep ? "See my market matches" : "Continue"}
          </button>
        </div>
      </Card>
    </div>
  );
}
