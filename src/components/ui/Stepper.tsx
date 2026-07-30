const STEPS = ["Profile", "Match", "Compare", "Verdict"] as const;

export function Stepper({ currentStep }: { currentStep: number }) {
  return (
    <ol className="flex items-center gap-2 text-sm">
      {STEPS.map((label, index) => {
        const isActive = index === currentStep;
        const isDone = index < currentStep;
        return (
          <li key={label} className="flex items-center gap-2">
            <span
              className={`flex items-center gap-2 rounded-sm border px-2.5 py-1 font-medium tracking-wide uppercase text-xs ${
                isActive
                  ? "border-amber bg-amber/15 text-amber"
                  : isDone
                    ? "border-white/30 text-white/70"
                    : "border-white/15 text-white/40"
              }`}
            >
              <span className="font-numeric">{String(index + 1).padStart(2, "0")}</span>
              {label}
            </span>
            {index < STEPS.length - 1 && <span className="text-white/25">&rarr;</span>}
          </li>
        );
      })}
    </ol>
  );
}
