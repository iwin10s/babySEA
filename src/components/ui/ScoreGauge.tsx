const TICK_COUNT = 25;

function colorForScore(score: number): { fill: string; text: string } {
  if (score >= 70) return { fill: "bg-jade", text: "text-jade" };
  if (score >= 50) return { fill: "bg-amber", text: "text-amber-dark" };
  return { fill: "bg-terracotta", text: "text-terracotta" };
}

export function ScoreGauge({ score, label }: { score: number; label?: string }) {
  const filledTicks = Math.round((score / 100) * TICK_COUNT);
  const { fill, text } = colorForScore(score);

  return (
    <div>
      <div className="flex items-baseline gap-2">
        <span className={`font-numeric text-4xl font-semibold ${text}`}>{score}</span>
        <span className="text-ink-muted text-sm">/ 100</span>
      </div>
      {label && <p className="mt-0.5 text-sm font-medium">{label}</p>}
      <div className="mt-2 flex gap-0.5" aria-hidden>
        {Array.from({ length: TICK_COUNT }).map((_, i) => (
          <span
            key={i}
            className={`h-3 w-1.5 rounded-[1px] ${i < filledTicks ? fill : "bg-hairline"}`}
          />
        ))}
      </div>
    </div>
  );
}
