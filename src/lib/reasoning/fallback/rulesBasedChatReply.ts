import type { ChatInput, ChatOutput } from "../types";

const STOPWORDS = new Set([
  "the", "a", "an", "is", "are", "do", "does", "i", "we", "you", "to", "of", "for", "in", "on",
  "what", "how", "can", "will", "would", "my", "our", "and", "or", "it", "this", "that", "about",
  "need", "needs", "market", "there",
]);

function keywords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w));
}

interface SearchableFact {
  id: string;
  text: string;
  render: string;
}

/**
 * Always-must-work safety net for the chat: keyword-overlap search over the same
 * structured facts the LLM would have used, so a failed Gemini call still surfaces
 * genuinely relevant, grounded information instead of a dead error message.
 */
export function rulesBasedChatReply(input: ChatInput): ChatOutput {
  const { market, messages } = input;
  const lastUserMessage = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";
  const questionWords = new Set(keywords(lastUserMessage));

  const facts: SearchableFact[] = [
    ...market.regulatory_checklist.map((r) => ({
      id: r.id,
      text: `${r.agency} ${r.requirement} ${r.description}`,
      render: `**${r.agency} — ${r.requirement}**: ${r.description}`,
    })),
    ...market.financial_facts.map((f) => ({
      id: f.id,
      text: `${f.label}`,
      render: `**${f.label}**: ${f.value}${f.unit ? " " + f.unit : ""}`,
    })),
    ...market.cultural_notes.map((c, i) => ({
      id: `cultural-${i}`,
      text: c.note,
      render: c.note,
    })),
  ];

  const scored = facts
    .map((fact) => {
      const factWords = keywords(fact.text);
      const overlap = factWords.filter((w) => questionWords.has(w)).length;
      return { fact, overlap };
    })
    .filter((s) => s.overlap > 0)
    .sort((a, b) => b.overlap - a.overlap)
    .slice(0, 3);

  const disclaimer =
    market.dataset_status === "illustrative_estimate"
      ? ` (Note: ${market.country}'s figures here are illustrative estimates, not yet verified against official sources.)`
      : "";

  if (scored.length === 0) {
    return {
      reply: `I don't have grounded data on that for ${market.country} yet — I can only answer from the structured facts we've verified. Try asking about licensing, cost thresholds, or check the Requirements Checklist tab for the full list.${disclaimer}`,
      source: "rules_fallback",
    };
  }

  const reply = `Here's what I have in the structured data related to that:\n\n${scored
    .map((s) => `- ${s.fact.render}`)
    .join("\n")}${disclaimer}`;

  return { reply, source: "rules_fallback" };
}
