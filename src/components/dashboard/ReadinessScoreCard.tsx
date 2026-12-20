import { Card } from "@/components/ui/Card";
import { ScoreGauge } from "@/components/ui/ScoreGauge";

export function ReadinessScoreCard({ score }: { score: number }) {
  return (
    <Card className="p-6">
      <h2 className="mb-4 text-sm font-semibold tracking-wide text-ink-muted uppercase">Expansion Readiness Score</h2>
      <ScoreGauge score={score} label="Preliminary — refined as your profile fills out" />
    </Card>
  );
}
