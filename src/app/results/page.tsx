"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useProfileStore } from "@/lib/state/profileStore";
import { toBusinessProfile } from "@/lib/state/toBusinessProfile";
import { useHasHydrated } from "@/lib/state/useHasHydrated";
import { getAllMarketDatasets } from "@/lib/data/loader";
import { rankMarkets } from "@/lib/scoring/marketMatching";
import { MarketMatchCard } from "@/components/results/MarketMatchCard";
import { LoadingPlaceholder } from "@/components/ui/LoadingPlaceholder";

export default function ResultsPage() {
  const router = useRouter();
  const state = useProfileStore();
  const hydrated = useHasHydrated();
  const profile = useMemo(() => toBusinessProfile(state), [state]);

  useEffect(() => {
    if (!hydrated) return;
    // Read imperative getState() — the reactive snapshot above can lag by one render right after
    // hydration completes (useSyncExternalStore + SSR quirk), which would wrongly redirect a valid session.
    if (!toBusinessProfile(useProfileStore.getState())) router.replace("/wizard");
  }, [hydrated, router]);

  if (!hydrated) return <LoadingPlaceholder />;
  if (!profile) return null;

  if (profile.sector !== "beauty_personal_care") {
    return (
      <div className="mx-auto max-w-xl text-center">
        <h2 className="text-lg font-semibold">Not enough data for this sector yet</h2>
        <p className="mt-2 text-sm text-ink-muted">
          This prototype currently models the beauty & personal care sector in depth. Support for
          other sectors is planned but not yet available — we don&apos;t want to show you a score we
          can&apos;t stand behind.
        </p>
        <Link href="/wizard" className="mt-6 inline-block text-sm font-medium text-marine">
          &larr; Back to profile
        </Link>
      </div>
    );
  }

  const rankings = rankMarkets(profile, getAllMarketDatasets());

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">Your AI Market Matches</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Ranked by a deterministic weighted scoring model against your business profile — not a
          black-box AI score.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {rankings.map((result, i) => (
          <MarketMatchCard key={result.market_id} result={result} rank={i + 1} />
        ))}
      </div>

      <div className="mt-8 flex justify-center">
        <Link
          href="/compare"
          className="rounded-sm bg-marine px-5 py-2.5 text-sm font-semibold text-white hover:bg-marine-dark transition-colors"
        >
          Compare Side-by-Side &rarr;
        </Link>
      </div>
    </div>
  );
}
