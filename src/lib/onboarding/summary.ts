import type { OnboardingProfileFields } from "./types";

const FIELD_LABELS: Partial<Record<keyof OnboardingProfileFields, string>> = {
  company_name: "Company name",
  industry: "Industry",
  country_of_operation: "Country of operation",
  products_or_services: "Products or services",
  company_size_employees: "Company size",
  annual_revenue_range: "Annual revenue",
  current_markets_served: "Current markets served",
  export_experience: "Export experience",
  target_expansion_country: "Target country for expansion",
  expansion_goals: "Expansion goals",
  expansion_budget: "Expansion budget",
  npra_registered: "NPRA registration",
  halal_or_gmp_certified: "Halal / GMP certification",
  sg_notification_familiarity: "Familiarity with Singapore's cosmetic notification requirements",
};

function formatValue(field: keyof OnboardingProfileFields, value: unknown): string | null {
  if (value === undefined || value === null) return null;
  if (Array.isArray(value)) return value.length > 0 ? value.join(", ") : null;
  if (typeof value === "boolean") {
    if (field === "export_experience") return value ? "Yes" : "No";
    return value ? "Yes" : "No";
  }
  if (typeof value === "string" && value.trim().length === 0) return null;
  return String(value);
}

/** Plain-language recap of everything collected so far, used by the rules-based fallback's confirmation step. */
export function formatProfileSummary(profile: OnboardingProfileFields): string {
  const lines: string[] = [];
  for (const [field, label] of Object.entries(FIELD_LABELS) as [keyof OnboardingProfileFields, string][]) {
    const formatted = formatValue(field, profile[field]);
    if (formatted !== null) lines.push(`- ${label}: ${formatted}`);
  }
  return `Here's what I've got so far:\n${lines.join("\n")}`;
}
