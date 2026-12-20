import { MapPin } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export function RecommendedMarketCard({ explanation }: { explanation: string }) {
  return (
    <Card className="p-6">
      <h2 className="mb-4 text-sm font-semibold tracking-wide text-ink-muted uppercase">Recommended Market</h2>
      <div className="flex items-center gap-3">
        <span className="rounded-md bg-jade-soft p-2 text-jade">
          <MapPin className="h-5 w-5" />
        </span>
        <div>
          <p className="text-lg font-semibold text-ink">Singapore</p>
          <Badge variant="jade">Top match</Badge>
        </div>
      </div>
      <p className="mt-4 text-sm text-ink-muted">{explanation}</p>
    </Card>
  );
}
