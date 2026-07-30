import type { RegulatoryCategory } from "@/lib/data/schema";

export const CATEGORY_ORDER: RegulatoryCategory[] = [
  "incorporation",
  "planning",
  "licensing",
  "customs",
  "tax",
  "labor",
  "safety",
  "optional_strategic",
];

export const CATEGORY_LABELS: Record<RegulatoryCategory, string> = {
  incorporation: "Incorporation",
  planning: "Planning & Premises",
  licensing: "Licensing",
  customs: "Customs & Import",
  tax: "Tax",
  labor: "Labor",
  safety: "Safety",
  optional_strategic: "Optional / Strategic",
};
