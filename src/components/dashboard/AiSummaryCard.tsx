import { Sparkles } from "lucide-react";
import { Card } from "@/components/ui/Card";

export function AiSummaryCard({ summary }: { summary: string }) {
  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-amber-dark" />
        <h2 className="text-sm font-semibold tracking-wide text-ink-muted uppercase">AI Summary</h2>
      </div>
      <p className="text-sm leading-relaxed text-ink">{summary}</p>
    </Card>
  );
}
