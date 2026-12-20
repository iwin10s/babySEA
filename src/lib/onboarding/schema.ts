import { z } from "zod";

const TriStateSchema = z.enum(["yes", "no", "not_sure"]);

/** Zod mirror of `OnboardingProfileFields` — every field optional since the profile is built incrementally. */
export const OnboardingProfileFieldsSchema = z.object({
  company_name: z.string().min(1).optional(),
  industry: z.string().min(1).optional(),
  is_cosmetics_industry: z.boolean().optional(),
  country_of_operation: z.string().min(1).optional(),
  products_or_services: z.string().min(1).optional(),
  company_size_employees: z.string().min(1).optional(),
  annual_revenue_range: z.string().min(1).optional(),
  current_markets_served: z.array(z.string()).optional(),
  export_experience: z.boolean().optional(),
  target_expansion_country: z.string().nullable().optional(),
  expansion_goals: z.string().min(1).optional(),
  expansion_budget: z.string().nullable().optional(),
  npra_registered: TriStateSchema.optional(),
  halal_or_gmp_certified: TriStateSchema.optional(),
  sg_notification_familiarity: TriStateSchema.optional(),
});

export type OnboardingProfileFieldsInput = z.infer<typeof OnboardingProfileFieldsSchema>;
