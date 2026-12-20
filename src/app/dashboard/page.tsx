import type { OnboardingProfileFields } from "@/lib/onboarding/types";
import { BusinessProfileCard } from "@/components/dashboard/BusinessProfileCard";
import { ReadinessScoreCard } from "@/components/dashboard/ReadinessScoreCard";
import { RecommendedMarketCard } from "@/components/dashboard/RecommendedMarketCard";
import { AiSummaryCard } from "@/components/dashboard/AiSummaryCard";
import { ExpansionProgressCard, type ChecklistItem } from "@/components/dashboard/ExpansionProgressCard";

// MVP: the readiness score is a fixed placeholder until real scoring is wired to this profile shape.
const PLACEHOLDER_READINESS_SCORE = 68;

// TEMPORARY: Supabase is down upstream, so this page can't read a real onboarding_profiles
// row right now. Using a fixed placeholder profile so the dashboard is still demoable.
// Swap this back for a real Supabase fetch (see git history on this file) once it's back.
const PLACEHOLDER_PROFILE: OnboardingProfileFields = {
  company_name: "Acme Beauty Sdn Bhd",
  industry: "Cosmetics",
  is_cosmetics_industry: true,
  country_of_operation: "Malaysia",
  products_or_services: "Natural skincare and haircare products",
  company_size_employees: "11-50",
  annual_revenue_range: "RM 1M - 5M",
  current_markets_served: ["Malaysia"],
  export_experience: false,
  target_expansion_country: "Singapore",
  expansion_goals: "Establish a regional presence and build credibility for further ASEAN expansion",
  expansion_budget: "RM 150,000",
  npra_registered: "yes",
  halal_or_gmp_certified: "yes",
  sg_notification_familiarity: "not_sure",
};

function buildSingaporeExplanation(profile: OnboardingProfileFields): string {
  const industry = profile.industry ?? "your industry";
  return `Singapore consistently ranks as the easiest ASEAN entry point for companies like yours in ${industry.toLowerCase()}: a transparent regulatory system, strong IP protection, and a business-friendly tax regime shorten time-to-market compared to neighboring markets. It also serves as a natural regional hub for reaching the rest of Southeast Asia once established.`;
}

function buildAiSummary(profile: OnboardingProfileFields): string {
  const company = profile.company_name ?? "Your company";
  const currentMarkets = profile.current_markets_served?.length ? profile.current_markets_served.join(", ") : "your home market";
  const goals = profile.expansion_goals ?? "growing into new Southeast Asian markets";

  return `${company} is currently established in ${currentMarkets} and looking toward ${goals}. Based on your profile, Singapore stands out as the recommended first move: it minimizes regulatory friction while giving you a credible base to court partners and customers across the wider region. The next steps are firming up your entry budget and reviewing the specific compliance requirements for your product category before committing to a timeline.`;
}

function buildChecklist(profile: OnboardingProfileFields): ChecklistItem[] {
  return [
    { label: "Business profile completed", done: true },
    { label: "Market opportunity identified (Singapore)", done: true },
    { label: "Regulatory requirements reviewed", done: false },
    { label: "Expansion budget confirmed", done: Boolean(profile.expansion_budget) },
    { label: "Expert consultation scheduled", done: false },
  ];
}

export default function DashboardPage() {
  const profile = PLACEHOLDER_PROFILE;

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-ink">Expansion Dashboard</h1>
        <p className="mt-1 text-sm text-ink-muted">A snapshot of {profile.company_name ?? "your business"}&apos;s expansion readiness.</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <BusinessProfileCard profile={profile} />
        </div>
        <ReadinessScoreCard score={PLACEHOLDER_READINESS_SCORE} />

        <RecommendedMarketCard explanation={buildSingaporeExplanation(profile)} />
        <div className="lg:col-span-2">
          <AiSummaryCard summary={buildAiSummary(profile)} />
        </div>

        <div className="lg:col-span-3">
          <ExpansionProgressCard items={buildChecklist(profile)} />
        </div>
      </div>
    </div>
  );
}
