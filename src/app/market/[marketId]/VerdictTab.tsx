"use client";

import { useEffect, useState } from "react";
import type { MarketDataset } from "@/lib/data/schema";
import type { BusinessProfile } from "@/lib/scoring/types";
import type { VerdictOutput } from "@/lib/reasoning/types";
import { Card } from "@/components/ui/Card";
import { VerdictResultCard } from "@/components/market/VerdictResultCard";

function VerdictSkeleton() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="h-16 w-40 rounded-md bg-hairline/60" />
      <div className="h-4 w-full rounded bg-hairline/60" />
      <div className="h-4 w-5/6 rounded bg-hairline/60" />
      <div className="h-4 w-2/3 rounded bg-hairline/60" />
      <p className="pt-2 text-xs text-ink-muted">Processing scenario against structured market facts…</p>
    </div>
  );
}

export function VerdictTab({ market, businessProfile }: { market: MarketDataset; businessProfile: BusinessProfile }) {
  const [verdict, setVerdict] = useState<VerdictOutput | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setVerdict(null);
    setError(false);

    fetch("/api/verdict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ marketId: market.market_id, businessProfile }),
    })
      .then((res) => {
        if (!res.ok) throw new Error(`Verdict request failed: ${res.status}`);
        return res.json();
      })
      .then((data: VerdictOutput) => {
        if (!cancelled) setVerdict(data);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [market.market_id, businessProfile]);

  if (error) {
    return (
      <Card className="p-6">
        <p className="text-sm text-terracotta">
          Couldn&apos;t reach the reasoning service. Please try reopening this tab.
        </p>
      </Card>
    );
  }

  if (!verdict) {
    return (
      <Card className="p-6">
        <VerdictSkeleton />
      </Card>
    );
  }

  return <VerdictResultCard verdict={verdict} />;
}
