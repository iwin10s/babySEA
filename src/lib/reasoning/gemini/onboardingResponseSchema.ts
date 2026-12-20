import { Type, type Schema } from "@google/genai";
import { z } from "zod";
import { OnboardingProfileFieldsSchema } from "@/lib/onboarding/schema";

const TRI_STATE_ENUM = ["yes", "no", "not_sure"];

/** Gemini controlled-generation schema — first line of defense against malformed output. */
export const ONBOARDING_GEMINI_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    assistant_message: { type: Type.STRING },
    field_updates: {
      type: Type.OBJECT,
      properties: {
        company_name: { type: Type.STRING, nullable: true },
        industry: { type: Type.STRING, nullable: true },
        is_cosmetics_industry: { type: Type.BOOLEAN, nullable: true },
        country_of_operation: { type: Type.STRING, nullable: true },
        products_or_services: { type: Type.STRING, nullable: true },
        company_size_employees: { type: Type.STRING, nullable: true },
        annual_revenue_range: { type: Type.STRING, nullable: true },
        current_markets_served: { type: Type.ARRAY, items: { type: Type.STRING }, nullable: true },
        export_experience: { type: Type.BOOLEAN, nullable: true },
        target_expansion_country: { type: Type.STRING, nullable: true },
        expansion_goals: { type: Type.STRING, nullable: true },
        expansion_budget: { type: Type.STRING, nullable: true },
        npra_registered: { type: Type.STRING, enum: TRI_STATE_ENUM, nullable: true },
        halal_or_gmp_certified: { type: Type.STRING, enum: TRI_STATE_ENUM, nullable: true },
        sg_notification_familiarity: { type: Type.STRING, enum: TRI_STATE_ENUM, nullable: true },
      },
    },
    is_ready_for_confirmation: { type: Type.BOOLEAN },
    is_confirmed: { type: Type.BOOLEAN },
  },
  required: ["assistant_message", "field_updates", "is_ready_for_confirmation", "is_confirmed"],
};

/** Second line of defense: structural + value validation of the parsed JSON. */
export const OnboardingGeminiResponseZodSchema = z.object({
  assistant_message: z.string(),
  field_updates: OnboardingProfileFieldsSchema,
  is_ready_for_confirmation: z.boolean(),
  is_confirmed: z.boolean(),
});

export type OnboardingGeminiResponse = z.infer<typeof OnboardingGeminiResponseZodSchema>;
