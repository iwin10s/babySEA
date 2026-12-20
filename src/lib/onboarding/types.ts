/** Tri-state answer for the cosmetics-specific compliance questions. */
export type TriState = "yes" | "no" | "not_sure";

/**
 * A general, industry-agnostic business profile built incrementally over the course of
 * an onboarding conversation. Deliberately separate from `src/lib/scoring/types.ts`'s
 * `BusinessProfile` (the narrow beauty-vertical shape the wizard/scoring engine consumes) —
 * this is a broader shape for gathering information only, not for scoring.
 */
export interface OnboardingProfileFields {
  company_name?: string;
  /** Free text, not an enum — never locks the founder into a fixed industry list. */
  industry?: string;
  /** Derived (by the LLM or the fallback's keyword check) from `industry`, never asked directly. */
  is_cosmetics_industry?: boolean;
  country_of_operation?: string;
  products_or_services?: string;
  company_size_employees?: string;
  annual_revenue_range?: string;
  current_markets_served?: string[];
  export_experience?: boolean;
  target_expansion_country?: string | null;
  expansion_goals?: string;
  expansion_budget?: string | null;
  npra_registered?: TriState;
  halal_or_gmp_certified?: TriState;
  sg_notification_familiarity?: TriState;
}

/** Canonical ask-order for the core fields, shared by the prompt builder and the fallback sequencer. */
export const CORE_FIELD_ORDER: (keyof OnboardingProfileFields)[] = [
  "company_name",
  "industry",
  "country_of_operation",
  "products_or_services",
  "company_size_employees",
  "annual_revenue_range",
  "current_markets_served",
  "export_experience",
  "target_expansion_country",
  "expansion_goals",
  "expansion_budget",
];

/** Extra fields asked only when `is_cosmetics_industry` is true. */
export const COSMETICS_FIELD_ORDER: (keyof OnboardingProfileFields)[] = [
  "npra_registered",
  "halal_or_gmp_certified",
  "sg_notification_familiarity",
];

/** Fields where "no answer given" is a legitimate final value, so completeness never requires them. */
const OPTIONAL_FIELDS = new Set<keyof OnboardingProfileFields>(["target_expansion_country", "expansion_budget"]);

function isFieldAnswered(profile: OnboardingProfileFields, field: keyof OnboardingProfileFields): boolean {
  if (OPTIONAL_FIELDS.has(field)) return field in profile;
  const value = profile[field];
  if (value === undefined || value === null) return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  return true;
}

function requiredFieldOrder(profile: OnboardingProfileFields): (keyof OnboardingProfileFields)[] {
  return profile.is_cosmetics_industry ? [...CORE_FIELD_ORDER, ...COSMETICS_FIELD_ORDER] : CORE_FIELD_ORDER;
}

export function isOnboardingProfileComplete(profile: OnboardingProfileFields): boolean {
  return requiredFieldOrder(profile).every((field) => isFieldAnswered(profile, field));
}

/** All still-unanswered required fields, in canonical ask-order. */
export function missingFields(profile: OnboardingProfileFields): (keyof OnboardingProfileFields)[] {
  return requiredFieldOrder(profile).filter((field) => !isFieldAnswered(profile, field));
}

/** The first unanswered field in canonical order, or null once everything required is present. */
export function nextMissingField(profile: OnboardingProfileFields): keyof OnboardingProfileFields | null {
  return missingFields(profile)[0] ?? null;
}
