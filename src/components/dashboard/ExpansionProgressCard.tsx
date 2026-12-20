import { CheckCircle2, Circle } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";

export interface ChecklistItem {
  label: string;
  done: boolean;
}

export function ExpansionProgressCard({ items }: { items: ChecklistItem[] }) {
  const completed = items.filter((i) => i.done).length;
  const percent = items.length > 0 ? (completed / items.length) * 100 : 0;

  return (
    <Card className="p-6">
      <h2 className="mb-4 text-sm font-semibold tracking-wide text-ink-muted uppercase">Expansion Progress</h2>
      <ProgressBar percent={percent} label={`${completed} of ${items.length} steps complete`} />
      <ul className="mt-4 space-y-2">
        {items.map((item) => (
          <li key={item.label} className="flex items-center gap-2 text-sm">
            {item.done ? <CheckCircle2 className="h-4 w-4 shrink-0 text-jade" /> : <Circle className="h-4 w-4 shrink-0 text-hairline" />}
            <span className={item.done ? "text-ink" : "text-ink-muted"}>{item.label}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
