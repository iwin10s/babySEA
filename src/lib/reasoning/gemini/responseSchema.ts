import { Type, type Schema } from "@google/genai";
import { z } from "zod";

/** Gemini controlled-generation schema — first line of defense against malformed output. */
export const GEMINI_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    score: { type: Type.NUMBER },
    verdict_label: { type: Type.STRING },
    why_it_works: { type: Type.ARRAY, items: { type: Type.STRING } },
    why_capped: { type: Type.ARRAY, items: { type: Type.STRING } },
    what_would_improve: { type: Type.ARRAY, items: { type: Type.STRING } },
    grounded_facts_used: { type: Type.ARRAY, items: { type: Type.STRING } },
    data_disclaimer: { type: Type.STRING, nullable: true },
  },
  required: ["score", "verdict_label", "why_it_works", "why_capped", "what_would_improve", "grounded_facts_used"],
};

/** Second line of defense: structural + value validation of the parsed JSON. */
export const VerdictResponseZodSchema = z.object({
  score: z.number(),
  verdict_label: z.string(),
  why_it_works: z.array(z.string()),
  why_capped: z.array(z.string()),
  what_would_improve: z.array(z.string()),
  grounded_facts_used: z.array(z.string()),
  data_disclaimer: z.string().nullable().optional(),
});

export type GeminiVerdictResponse = z.infer<typeof VerdictResponseZodSchema>;
