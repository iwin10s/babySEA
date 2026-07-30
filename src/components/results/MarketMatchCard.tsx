import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { ConfidenceTag } from "@/components/ui/ConfidenceTag";
import { ScoreGauge } from "@/components/ui/ScoreGauge";
import type { MarketMatchResult } from "@/lib/scoring/types";

function oneLineReason(result: MarketMatchResult): string {
  const top = [...result.breakdown].sort((a, b) => b.weightedContribution - a.weightedContribution)[0];
  return `Strongest driver: ${top.factor} (${Math.round(top.rawScore)}/100).`;
}

export function MarketMatchCard({ result, rank }: { result: MarketMatchResult; rank: number }) {
  return (
    <Card className="p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-wide text-ink-muted uppercase">Rank #{rank}</p>
          <h3 className="text-xl font-semibold">{result.country}</h3>
        </div>
        <ConfidenceTag status={result.dataset_status} />
      </div>

      <div className="mt-4">
        <ScoreGauge score={result.score} label="Market Match Score" />
      </div>

      <p className="mt-3 text-sm text-ink-muted">{oneLineReason(result)}</p>

      <details className="mt-4 group">
        <summary className="cursor-pointer text-sm font-medium text-marine">See weight breakdown</summary>
        <ul className="mt-3 space-y-1.5 text-sm">
          {result.breakdown.map((f) => (
            <li key={f.factor} className="flex items-center justify-between border-b border-hairline pb-1.5">
              <span className="text-ink-muted">
                {f.factor} <span className="font-numeric text-xs">({Math.round(f.weight * 100)}%)</span>
              </span>
              <span className="font-numeric">{Math.round(f.rawScore)}/100</span>
            </li>
          ))}
        </ul>
      </details>

      <Link
        href={`/market/${result.market_id}`}
        className="mt-5 inline-block rounded-sm border border-marine px-4 py-2 text-sm font-semibold text-marine hover:bg-marine hover:text-white transition-colors"
      >
        View Details &rarr;
      </Link>
    </Card>
  );
}
