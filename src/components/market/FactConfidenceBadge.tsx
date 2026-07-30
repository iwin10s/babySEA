import { Badge } from "@/components/ui/Badge";
import type { ConfidenceLevel } from "@/lib/data/schema";

const LABELS: Record<ConfidenceLevel, string> = {
  official: "Official",
  secondary: "Secondary Source",
  anecdotal: "Anecdotal",
  illustrative_estimate: "Illustrative Estimate",
};

export function FactConfidenceBadge({ confidence_level }: { confidence_level: ConfidenceLevel }) {
  const isIllustrative = confidence_level === "illustrative_estimate";
  return (
    <Badge variant={isIllustrative ? "burnt" : "jade"} dashed={isIllustrative}>
      {LABELS[confidence_level]}
    </Badge>
  );
}
