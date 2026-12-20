"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useProfileStore } from "@/lib/state/profileStore";
import { toBusinessProfile } from "@/lib/state/toBusinessProfile";
import { useHasHydrated } from "@/lib/state/useHasHydrated";
import { hasMarketDataset, getMarketDataset } from "@/lib/data/loader";
import { ConfidenceTag } from "@/components/ui/ConfidenceTag";
import { LoadingPlaceholder } from "@/components/ui/LoadingPlaceholder";
import { ChecklistTab } from "./ChecklistTab";
import { VerdictTab } from "./VerdictTab";
import { ChatTab } from "./ChatTab";

type Tab = "checklist" | "verdict" | "chat";

export default function MarketDetailPage() {
  const router = useRouter();
  const params = useParams<{ marketId: string }>();
  const state = useProfileStore();
  const hydrated = useHasHydrated();
  const profile = useMemo(() => toBusinessProfile(state), [state]);
  const [tab, setTab] = useState<Tab>("checklist");

  useEffect(() => {
    if (!hydrated) return;
    // Read the store's imperative getState() rather than the reactive `state` above: right after
    // hydration finishes, the reactive snapshot can lag by one render (a useSyncExternalStore +
    // SSR hydration quirk), which would otherwise redirect a valid session back to /wizard.
    if (!toBusinessProfile(useProfileStore.getState())) router.replace("/wizard");
  }, [hydrated, router]);

  const marketId = params.marketId;
  if (!marketId || !hasMarketDataset(marketId)) {
    return (
      <div className="text-center text-sm text-ink-muted">
        Unknown market. <a href="/results" className="text-marine underline">Back to results</a>
      </div>
    );
  }

  if (!hydrated) return <LoadingPlaceholder />;
  if (!profile) return null;

  const market = getMarketDataset(marketId);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{market.country}</h1>
          <p className="text-sm text-ink-muted">{market.sector} sector entry assessment</p>
        </div>
        <ConfidenceTag status={market.dataset_status} />
      </div>

      {/* {market.dataset_status === "illustrative_estimate" && (
        <div className="dashed-illustrative mb-6 rounded-md border bg-burnt-soft px-4 py-3 text-sm text-burnt">
          Every figure shown for {market.country} is an illustrative estimate for demo purposes and has
          not yet been verified against official sources.
        </div>
      )} */}

      <div className="mb-6 flex gap-1 border-b border-hairline">
        {(
          [
            ["checklist", "Requirements Checklist"],
            ["verdict", "Survival Verdict"],
            ["chat", "Ask & Simulate"],
          ] as [Tab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`px-4 py-2.5 text-sm font-semibold border-b-2 -mb-px transition-colors ${
              tab === key ? "border-marine text-marine" : "border-transparent text-ink-muted hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "checklist" && <ChecklistTab market={market} />}
      {tab === "verdict" && <VerdictTab market={market} businessProfile={profile} />}
      {tab === "chat" && <ChatTab market={market} businessProfile={profile} />}
    </div>
  );
}
