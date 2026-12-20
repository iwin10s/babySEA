import { BarChart3, LineChart, Sparkles, Users, Star, ShieldCheck, Tag, UserCheck, Target } from "lucide-react";
import { InfoCard } from "@/components/market/InfoCard";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 text-sm font-semibold tracking-wide text-ink-muted uppercase">{title}</h2>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

export default function SingaporeOverviewPage() {
  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-ink">Singapore Market Overview</h1>
        <p className="mt-1 text-sm text-ink-muted">A snapshot of the Singapore cosmetics market for founders evaluating expansion.</p>
      </div>

      {/* <div className="dashed-illustrative mb-8 rounded-md border bg-burnt-soft px-4 py-3 text-sm text-burnt">
        Every figure and note below is placeholder / illustrative data for demo purposes and has not yet been
        verified against official sources.
      </div> */}

      <div className="space-y-8">
        <Section title="Market">
          <InfoCard icon={BarChart3} title="Market size">
            Singapore&apos;s cosmetics &amp; personal care market is estimated at{" "}
            <span className="font-numeric font-semibold text-ink">USD 1.2B</span> (2024, illustrative).
          </InfoCard>
          <InfoCard icon={LineChart} title="Growth">
            Projected to grow at roughly <span className="font-numeric font-semibold text-ink">6.8% CAGR</span> through
            2029, outpacing several regional peers (illustrative).
          </InfoCard>
          <InfoCard icon={Sparkles} title="Cosmetics industry outlook">
            Demand is shifting toward premium, ingredient-transparent, and multi-functional products, with strong
            appetite for brands that can demonstrate efficacy and clean formulations.
          </InfoCard>
        </Section>

        <Section title="Consumers">
          <InfoCard icon={Users} title="Consumer preferences">
            Singaporean consumers tend to be research-driven and ingredient-conscious, favoring brands with clear
            claims, dermatological backing, and strong online reviews before purchasing.
          </InfoCard>
          <InfoCard icon={Star} title="Popular beauty trends">
            K-beauty-inspired skincare routines, "clean" and fragrance-free formulations, multi-functional
            (skincare + makeup hybrid) products, and sustainable/refillable packaging.
          </InfoCard>
        </Section>

        <Section title="Regulations">
          <InfoCard icon={ShieldCheck} title="HSA cosmetic notification">
            Cosmetic products must be notified to the Health Sciences Authority (HSA) via the PRISM system before
            they can be placed on the Singapore market.
          </InfoCard>
          <InfoCard icon={Tag} title="Labeling requirements">
            Labels must be in English, list the full ingredient (INCI) declaration, and include usage instructions,
            net quantity, and manufacturer/importer details.
          </InfoCard>
          <InfoCard icon={UserCheck} title="Responsible Person requirement">
            Every notified product must have a locally accountable Responsible Person who ensures the product meets
            safety and labeling requirements and can respond to HSA inquiries.
          </InfoCard>
        </Section>

        <Section title="Opportunities">
          <InfoCard icon={Target} title="Why Singapore is attractive for Malaysian cosmetic brands">
            Geographic and cultural proximity, a shared regulatory familiarity, straightforward notification-based
            (rather than pre-approval) market entry, and Singapore&apos;s role as a regional hub make it a natural
            first international market for Malaysian cosmetic brands looking to build regional credibility.
          </InfoCard>
        </Section>
      </div>
    </div>
  );
}
