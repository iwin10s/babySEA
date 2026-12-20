import type { MarketDataset } from "@/lib/data/schema";
import type { BusinessProfile, SurvivalScoreBreakdown } from "@/lib/scoring/types";

export interface VerdictInput {
  businessProfile: BusinessProfile;
  market: MarketDataset;
  deterministicScore: number;
  scoreBreakdown: SurvivalScoreBreakdown;
  /** Retrieved facts about this specific founder's own history on the platform (RAG, not
   * fine-tuning) — grows richer the more they use BabySEA. Optional: empty for first-time use. */
  personalizationNotes?: string[];
}

export interface VerdictOutput {
  score: number;
  verdict_label: string;
  why_it_works: string[];
  why_capped: string[];
  what_would_improve: string[];
  /** ids referencing regulatory_checklist / financial_facts entries actually cited */
  grounded_facts_used: string[];
  data_disclaimer: string | null;
  source: "gemini" | "rules_fallback";
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatInput {
  businessProfile: BusinessProfile;
  market: MarketDataset;
  /** Full history including the latest user message. */
  messages: ChatMessage[];
  /** Retrieved facts about this specific founder's own history on the platform (RAG, not
   * fine-tuning) — grows richer the more they use BabySEA. Optional: empty for first-time use. */
  personalizationNotes?: string[];
}

export interface ChatOutput {
  reply: string;
  source: "gemini" | "rules_fallback";
}
