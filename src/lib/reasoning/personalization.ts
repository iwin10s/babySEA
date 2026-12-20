import "server-only";
import { listBusinessProfilesForUser } from "@/lib/db/businessProfiles";
import { listRecentAssessmentsForUser } from "@/lib/db/assessments";

/**
 * Builds a short list of facts BabySEA actually knows about this specific founder from
 * their own past use of the platform — still retrieval (RAG), never fine-tuning: these
 * are real rows pulled for this user_id, handed to the LLM as additional grounded
 * context alongside the market dataset, never baked into the model itself.
 */
export async function buildPersonalizationNotes(userId: string, marketId: string): Promise<string[]> {
  const notes: string[] = [];

  try {
    const [profiles, assessments] = await Promise.all([
      listBusinessProfilesForUser(userId),
      listRecentAssessmentsForUser(userId, 5),
    ]);

    if (profiles.length > 0) {
      const latest = profiles[0];
      notes.push(
        `This founder has saved ${profiles.length} business profile(s) on BabySEA. Most recent: ` +
          `${latest.service_format} / ${latest.product_category}, ${latest.price_positioning} positioning, ` +
          `capital ${latest.capital_available_sgd} SGD, priority ${latest.priority}.`,
      );
    }

    const sameMarket = assessments.filter((a) => a.market_id === marketId);
    if (sameMarket.length > 0) {
      const scores = sameMarket.map((a) => a.score).join(", ");
      notes.push(`This founder has run ${sameMarket.length} prior assessment(s) for this market, with scores: ${scores}.`);
    }

    const otherMarkets = [...new Set(assessments.filter((a) => a.market_id !== marketId).map((a) => a.market_id))];
    if (otherMarkets.length > 0) {
      notes.push(`This founder has also assessed: ${otherMarkets.join(", ")}.`);
    }
  } catch (err) {
    console.warn("[personalization] Failed to build notes, continuing without them:", err);
  }

  return notes;
}
