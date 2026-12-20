import { CORE_FIELD_ORDER, COSMETICS_FIELD_ORDER, missingFields, type OnboardingProfileFields } from "@/lib/onboarding/types";
import type { OnboardingChatInput } from "../onboardingTypes";

const FIELD_PROMPTS: Record<keyof OnboardingProfileFields, string> = {
  company_name: "the company's name",
  industry: "what industry the company is in",
  is_cosmetics_industry: "(derived, never asked directly)",
  country_of_operation: "the country the company currently operates in",
  products_or_services: "what products or services the company sells",
  company_size_employees: "the company's size (number of employees)",
  annual_revenue_range: "the company's annual revenue (a range is fine)",
  current_markets_served: "which markets the company currently serves",
  export_experience: "whether the company has any export experience (yes/no)",
  target_expansion_country: "which country, if any, they want to expand into",
  expansion_goals: "what their expansion goals are",
  expansion_budget: "their expansion budget (optional — fine to skip)",
  npra_registered: "Are your products registered with NPRA?",
  halal_or_gmp_certified: "Do you have Halal or GMP certification?",
  sg_notification_familiarity: "Are you familiar with Singapore's cosmetic notification requirements?",
};

function serializeKnownFacts(profile: OnboardingProfileFields): string {
  const entries = Object.entries(profile).filter(([, v]) => v !== undefined && v !== null && v !== "");
  if (entries.length === 0) return "(nothing yet)";
  return entries.map(([k, v]) => `- ${k}: ${Array.isArray(v) ? v.join(", ") : v}`).join("\n");
}

export function buildOnboardingChatPrompt(input: OnboardingChatInput): string {
  const { messages, profileSoFar, websiteExtract, websiteFetchFailureNote } = input;

  const history = messages.map((m) => `${m.role === "user" ? "Founder" : "BabySEA"}: ${m.content}`).join("\n");

  const missingList = missingFields(profileSoFar)
    .map((f) => `- ${f}: ${FIELD_PROMPTS[f]}`)
    .join("\n");

  return `You are BabySEA's onboarding assistant. Your ONLY job is to have a short, natural conversation to build a general business profile for a founder who wants help assessing expansion into Southeast Asia.

HARD RULES — these override everything else:
1. Ask exactly ONE question at a time. Never ask more than one question in a single message.
2. Never ask about a fact already present in KNOWN FACTS below.
3. Never repeat a question that's already been answered in CONVERSATION SO FAR.
4. Keep the conversation friendly, concise, and professional — a sentence or two per turn, no long paragraphs.
5. You must NEVER generate a recommendation, verdict, score, market analysis, or report of any kind. You only gather information. If the founder asks for advice or a score, gently say that comes later, and continue gathering information.
6. Only ask the three cosmetics-specific questions (npra_registered, halal_or_gmp_certified, sg_notification_familiarity) if the founder's industry is Cosmetics (i.e. \`is_cosmetics_industry\` is or becomes true). Never ask them otherwise.
7. Once every required field below is known, your \`assistant_message\` must be a plain-language summary of the ENTIRE profile collected so far, followed by an explicit question asking the founder to confirm it's correct. Set \`is_ready_for_confirmation: true\` on that turn.
8. Set \`is_confirmed: true\` ONLY when your previous turn already presented that summary and the founder's latest message is a clear, unambiguous affirmative (e.g. "yes", "that's correct", "looks good"). If they instead correct something, capture the correction in \`field_updates\`, present the corrected summary again, and keep \`is_confirmed: false\`.
9. Every turn, always extract into \`field_updates\` any of the fields below that the founder's LATEST message answered — including fields they volunteered without being asked. Leave a field null/absent in \`field_updates\` if it wasn't newly answered this turn.

ALL FIELDS TO COLLECT (core fields, always asked in a natural order — company size and revenue can be approximate ranges):
${CORE_FIELD_ORDER.map((f) => `- ${f}: ${FIELD_PROMPTS[f]}`).join("\n")}

COSMETICS-ONLY FIELDS (ask these three, one at a time, ONLY if is_cosmetics_industry is true):
${COSMETICS_FIELD_ORDER.map((f) => `- ${f}: ${FIELD_PROMPTS[f]}`).join("\n")}

KNOWN FACTS SO FAR:
${serializeKnownFacts(profileSoFar)}

STILL MISSING (ask about the FIRST of these next, unless the founder's latest message already answered it):
${missingList || "(nothing — all required fields are known, proceed to the summary+confirmation step)"}
${
  websiteExtract
    ? `\nWEBSITE EXTRACT (from a company website the founder shared — treat these as UNCONFIRMED leads, not facts; mention what you found and ask the founder to confirm or correct it rather than silently filling it in):\n${websiteExtract}\n`
    : ""
}${websiteFetchFailureNote ? `\nNOTE: ${websiteFetchFailureNote} Don't imply you read the site — just continue the conversation naturally.\n` : ""}
CONVERSATION SO FAR:
${history || "(nothing yet — this is the opening message)"}

Respond with the next thing BabySEA should say (as \`assistant_message\`), plus the structured extraction described above. If this is the opening message (no conversation yet), greet the founder briefly and ask the first question.`;
}
