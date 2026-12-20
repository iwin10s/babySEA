"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useProfileStore } from "@/lib/state/profileStore";
import { toBusinessProfile } from "@/lib/state/toBusinessProfile";
import { useHasHydrated } from "@/lib/state/useHasHydrated";
import { getAllMarketDatasets } from "@/lib/data/loader";
import { rankMarkets } from "@/lib/scoring/marketMatching";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { ConfidenceTag } from "@/components/ui/ConfidenceTag";
import { LoadingPlaceholder } from "@/components/ui/LoadingPlaceholder";

interface CompareRow {
  id: string;
  metric: string;
  values: Record<string, string>;
}

export default function ComparePage() {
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
  if (!profile || profile.sector !== "beauty_personal_care") return null;

  const markets = getAllMarketDatasets();
  const rankings = rankMarkets(profile, markets);
  const scoreByMarket = new Map(rankings.map((r) => [r.market_id, r.score]));

  const rows: CompareRow[] = [
    {
      id: "score",
      metric: "Match Score",
      values: Object.fromEntries(markets.map((m) => [m.market_id, `${scoreByMarket.get(m.market_id)} / 100`])),
    },
    {
      id: "entry_cost",
      metric: "Est. Entry Capital",
      values: Object.fromEntries(
        markets.map((m) => [
          m.market_id,
          `${m.currency} ${m.scoring_inputs.estimated_min_capital.toLocaleString()}`,
        ]),
      ),
    },
    {
      id: "regulatory_ease",
      metric: "Regulatory Ease",
      values: Object.fromEntries(markets.map((m) => [m.market_id, `${m.scoring_inputs.regulatory_ease_score} / 100`])),
    },
    {
      id: "time_to_market",
      metric: "Time to Market",
      values: Object.fromEntries(markets.map((m) => [m.market_id, `${m.scoring_inputs.time_to_market_weeks} wks`])),
    },
  ];

  const columns: DataTableColumn<CompareRow>[] = [
    { key: "metric", header: "", render: (r) => <span className="font-medium">{r.metric}</span> },
    ...markets.map((m) => ({
      key: m.market_id,
      header: (
        <div className={m.dataset_status === "illustrative_estimate" ? "border-b-2 border-dashed border-burnt pb-1" : ""}>
          {m.country}
        </div>
      ),
      numeric: true,
      render: (r: CompareRow) => r.values[m.market_id],
    })),
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Comparative Market View</h1>
        <p className="mt-1 text-sm text-ink-muted">Side-by-side comparison across your top-matched markets.</p>
      </div>

      <div className="mb-4 flex flex-wrap gap-3">
        {markets.map((m) => (
          <div key={m.market_id} className="flex items-center gap-2 text-sm">
            <span className="font-medium">{m.country}</span>
            <ConfidenceTag status={m.dataset_status} />
          </div>
        ))}
      </div>

      <DataTable columns={columns} rows={rows} />

      <div className="mt-8 flex justify-center gap-4">
        {markets.map((m) => (
          <Link
            key={m.market_id}
            href={`/market/${m.market_id}`}
            className="rounded-sm border border-marine px-4 py-2 text-sm font-semibold text-marine hover:bg-marine hover:text-white transition-colors"
          >
            View {m.country} &rarr;
          </Link>
        ))}
      </div>
    </div>
  );
}
