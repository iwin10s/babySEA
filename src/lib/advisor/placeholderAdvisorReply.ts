export interface AdvisorTopic {
  id: string;
  keywords: string[];
  answer: string;
}

/**
 * MVP placeholder "AI" advisor: simulates recommendations via keyword-matched canned
 * answers rather than a live model call. Swap this out for a real Gemini-backed pipeline
 * (mirroring src/lib/reasoning/chatService.ts) once this page is ready to go live.
 */
export const ADVISOR_TOPICS: AdvisorTopic[] = [
  {
    id: "hsa_notification",
    keywords: ["hsa", "notif", "notify", "notification", "register", "registration", "prism"],
    answer:
      "Yes — cosmetic products sold in Singapore must be notified to the Health Sciences Authority (HSA) via the PRISM system before they go on sale. It's a notification-based system, not a pre-approval scheme, so HSA doesn't independently test your product — but you (or your appointed Responsible Person) are on the hook for ensuring it meets ASEAN Cosmetic Directive safety and labeling requirements before you notify.",
  },
  {
    id: "approval_timeline",
    keywords: ["long", "time", "timeline", "days", "weeks", "months", "approval", "process", "take", "fast", "quick"],
    answer:
      "Because Singapore uses notification rather than pre-approval, the notification itself is usually quick — often just a few business days once it's submitted. The real time cost for most founders is upfront: gathering your ingredient (INCI) list, safety documentation, and compliant labeling before you can submit. Budget for that prep work more than for HSA's own turnaround.",
  },
  {
    id: "consumer_preferences",
    keywords: ["consumer", "customer", "preference", "looking", "trend", "demand", "want", "buy", "market fit"],
    answer:
      "Singaporean consumers tend to be research-driven and ingredient-conscious — they'll check INCI lists and reviews before buying. Right now there's strong demand for clean, fragrance-free formulations, multi-functional skincare-makeup hybrids, K-beauty-inspired routines, and sustainable or refillable packaging. Brands that lead with clear, substantiated claims tend to do better than those leading on price.",
  },
  {
    id: "launch_prep",
    keywords: ["prepare", "launch", "before", "checklist", "need", "ready", "requirement", "steps", "start"],
    answer:
      "Before launching in Singapore, you'll generally want to have: (1) a Responsible Person appointed to stand behind your notification, (2) your product notified via PRISM, (3) English-language labeling with a full INCI ingredient declaration, net quantity, and usage instructions, (4) a local distributor or logistics partner sorted, and (5) any relevant certifications (e.g. Halal, GMP) lined up if they matter to your target customers.",
  },
];

const FALLBACK_ANSWER =
  "I don't have a placeholder answer for that specific question yet — I can currently speak to HSA notification, approval timelines, Singapore consumer preferences, and what to prepare before launching. Try asking about one of those, or check the Singapore Market Overview page for more context.";

const STOPWORDS = new Set([
  "the", "a", "an", "is", "are", "do", "does", "i", "we", "you", "to", "of", "for", "in", "on",
  "what", "how", "can", "will", "would", "my", "our", "and", "or", "it", "this", "that", "about",
  "should", "need", "singapore", "cosmetic", "cosmetics", "before",
]);

function keywords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w));
}

/** Keyword-overlap match against a small fixed set of canned topics — simulates an AI reply for the MVP. */
export function getPlaceholderAdvisorReply(question: string): string {
  const questionWords = new Set(keywords(question));

  const scored = ADVISOR_TOPICS.map((topic) => ({
    topic,
    overlap: topic.keywords.filter((kw) => [...questionWords].some((w) => w.includes(kw) || kw.includes(w))).length,
  }))
    .filter((s) => s.overlap > 0)
    .sort((a, b) => b.overlap - a.overlap);

  return scored[0]?.topic.answer ?? FALLBACK_ANSWER;
}
