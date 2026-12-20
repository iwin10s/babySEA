import Link from "next/link";
import { Card } from "@/components/ui/Card";

const FEATURES = [
  {
    title: "Guided Business Profiling",
    description: "A structured, plain-language wizard captures sector, revenue, capital, and priority.",
  },
  {
    title: "AI Market Matching",
    description: "A deterministic, explainable weighted scoring model ranks ASEAN markets against your profile.",
  },
  {
    title: "Comparative Market View",
    description: "Score, entry cost, regulatory ease, and time to market — side by side.",
  },
  {
    title: "Survival Verdict",
    description: "A grounded score and plain-language reasoning for your specific business model, in your selected market.",
  },
];

export default function LandingPage() {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <p className="mb-3 text-xs font-semibold tracking-widest text-marine uppercase">
        ASEAN Market Expansion Intelligence
      </p>
      <h1 className="text-3xl font-semibold sm:text-4xl">
        Know which ASEAN market fits your business — before you spend to find out.
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-ink-muted">
        BabySEA turns fragmented regulatory, market, and cultural data into a clear, explainable
        recommendation for SME founders expanding overseas.
      </p>

      <Link
        href="/wizard"
        className="mt-8 inline-block rounded-sm bg-amber px-6 py-3 text-sm font-semibold text-marine-dark hover:opacity-90 transition-opacity"
      >
        Start Assessment &rarr;
      </Link>

      <div className="mt-16 grid gap-4 text-left sm:grid-cols-2">
        {FEATURES.map((f) => (
          <Card key={f.title} className="p-5">
            <h3 className="font-semibold">{f.title}</h3>
            <p className="mt-1 text-sm text-ink-muted">{f.description}</p>
          </Card>
        ))}
      </div>

      <p className="mt-10 text-xs text-ink-muted">
        Singapore beauty & personal care data in this prototype is drawn from verified regulatory
        sources. Other markets show illustrative estimates, clearly labeled, never presented as
        verified fact.
      </p>
    </div>
  );
}
