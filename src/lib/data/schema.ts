export type ConfidenceLevel = "official" | "secondary" | "anecdotal" | "illustrative_estimate";

export interface FactMetadata {
  /** Real gov URL for verified facts; "internal:babySEA.md#section-3" for worked-example-only
   * figures; "illustrative:not-yet-verified" for illustrative markets. */
  source_url: string;
  date_retrieved: string;
  date_last_verified: string;
  confidence_level: ConfidenceLevel;
  /** true = due for re-check (Tier-1 volatile facts, or any illustrative fact) */
  expiry_flag: boolean;
}

export type RegulatoryCategory =
  | "incorporation"
  | "planning"
  | "licensing"
  | "customs"
  | "tax"
  | "labor"
  | "safety"
  | "optional_strategic";

export interface RegulatoryItem extends FactMetadata {
  id: string;
  agency: string;
  requirement: string;
  description: string;
  category: RegulatoryCategory;
  is_mandatory: boolean;
}

export interface FinancialFact extends FactMetadata {
  id: string;
  label: string;
  value: number | string;
  unit?: string;
}

export interface CulturalNote {
  note: string;
  metadata: FactMetadata;
}

export type BusinessFormat = "cafe" | "quick_service";
export type PriceTier = "value" | "mid" | "premium" | "specialty";

export interface MarketDataset {
  market_id: "sg-fnb" | "th-fnb" | "vn-fnb";
  country: string;
  country_code: "SG" | "TH" | "VN";
  sector: "F&B";
  /** Single field the UI and the LLM prompt both key off to render/announce disclaimers. */
  dataset_status: "verified" | "illustrative_estimate";
  currency: string;
  last_updated: string;

  scoring_inputs: {
    regulatory_ease_score: number; // 0-100, higher = simpler/faster process
    cost_index: number; // 0-100, higher = more expensive relative entry cost
    time_to_market_weeks: number;
    format_culture_fit: Record<BusinessFormat, number>;
    price_tier_reference: PriceTier; // dominant tier the market expects for F&B
    rent_premium_multiple: number; // e.g. 3.5 for SG per the spec's worked example
    estimated_min_capital: number; // in the market's local currency, used for Capital Fit scoring
    /** 0-100 scoring parameter: how viable an existing (e.g. Malaysia-sourced) supply chain
     * remains given this market's geographic/customs profile. Not a cited fact — a scoring input. */
    supply_chain_continuity: number;
  };

  regulatory_checklist: RegulatoryItem[];
  financial_facts: FinancialFact[];
  cultural_notes: CulturalNote[];
}
