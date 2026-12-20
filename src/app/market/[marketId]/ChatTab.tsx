"use client";

import { useRef, useState } from "react";
import type { MarketDataset } from "@/lib/data/schema";
import type { BusinessProfile } from "@/lib/scoring/types";
import type { ChatMessage, VerdictOutput } from "@/lib/reasoning/types";
import { Card } from "@/components/ui/Card";
import { VerdictResultCard } from "@/components/market/VerdictResultCard";

const FORMAT_OPTIONS = [
  { value: "standalone_store", label: "Standalone store" },
  { value: "spa_treatment_counter", label: "Spa / treatment counter" },
  { value: "franchise_kiosk", label: "Franchise kiosk" },
  { value: "ecommerce_pickup", label: "E-commerce + pickup" },
] as const;

const PRICE_TIER_OPTIONS = [
  { value: "value", label: "Mass-market" },
  { value: "mid", label: "Mid-market" },
  { value: "premium", label: "Premium" },
  { value: "specialty", label: "Luxury / prestige" },
] as const;

const PRIORITY_OPTIONS = [
  { value: "fastest_time_to_market", label: "Fastest time to market" },
  { value: "lowest_cost", label: "Lowest cost of entry" },
  { value: "largest_market", label: "Largest addressable market" },
  { value: "easiest_regulation", label: "Easiest regulatory path" },
] as const;

const selectClass =
  "w-full rounded-md border border-hairline bg-paper-raised px-2.5 py-1.5 text-sm focus:border-marine focus:outline-none";

export function ChatTab({ market, businessProfile }: { market: MarketDataset; businessProfile: BusinessProfile }) {
  const [scenario, setScenario] = useState<BusinessProfile>(businessProfile);
  const [recalculating, setRecalculating] = useState(false);
  const [latestVerdict, setLatestVerdict] = useState<VerdictOutput | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: `Ask me anything about entering ${market.country}, grounded in the structured facts on the Requirements Checklist tab. You can also tweak the scenario above and recalculate the Survival Verdict without changing your saved profile.`,
    },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const isScenarioModified = JSON.stringify(scenario) !== JSON.stringify(businessProfile);

  function updateScenario<K extends keyof BusinessProfile>(field: K, value: BusinessProfile[K]) {
    setScenario((s) => ({ ...s, [field]: value }));
  }

  async function handleRecalculate() {
    setRecalculating(true);
    setLatestVerdict(null);
    try {
      const res = await fetch("/api/verdict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ marketId: market.market_id, businessProfile: scenario }),
      });
      if (!res.ok) throw new Error(`Verdict request failed: ${res.status}`);
      const data: VerdictOutput = await res.json();
      setLatestVerdict(data);
    } catch {
      setLatestVerdict(null);
    } finally {
      setRecalculating(false);
    }
  }

  async function handleSend() {
    const content = input.trim();
    if (!content || sending) return;

    const nextMessages: ChatMessage[] = [...messages, { role: "user", content }];
    setMessages(nextMessages);
    setInput("");
    setSending(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ marketId: market.market_id, businessProfile: scenario, messages: nextMessages.slice(-20) }),
      });
      if (!res.ok) throw new Error(`Chat request failed: ${res.status}`);
      const data: { reply: string } = await res.json();
      setMessages((m) => [...m, { role: "assistant", content: data.reply }]);
    } catch {
      setMessages((m) => [
        ...m,
        { role: "assistant", content: "I couldn't reach the reasoning service just now — please try asking again." },
      ]);
    } finally {
      setSending(false);
      requestAnimationFrame(() => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }));
    }
  }

  return (
    <div className="space-y-6">
      <Card className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold tracking-wide text-ink-muted uppercase">Adjust Scenario</h3>
          {isScenarioModified && (
            <button
              type="button"
              onClick={() => setScenario(businessProfile)}
              className="text-xs font-medium text-marine underline underline-offset-2"
            >
              Reset to my profile
            </button>
          )}
        </div>
        <p className="mb-4 text-xs text-ink-muted">
          Changes here only affect this simulation — your saved profile from the wizard is untouched.
        </p>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-muted">Service format</label>
            <select
              className={selectClass}
              value={scenario.service_format}
              onChange={(e) => updateScenario("service_format", e.target.value as BusinessProfile["service_format"])}
            >
              {FORMAT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-muted">Price positioning</label>
            <select
              className={selectClass}
              value={scenario.price_positioning}
              onChange={(e) => updateScenario("price_positioning", e.target.value as BusinessProfile["price_positioning"])}
            >
              {PRICE_TIER_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-muted">Capital (SGD)</label>
            <input
              type="number"
              min={0}
              className={`${selectClass} font-numeric`}
              value={scenario.capital_available_sgd}
              onChange={(e) => updateScenario("capital_available_sgd", Number(e.target.value))}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-muted">Priority</label>
            <select
              className={selectClass}
              value={scenario.priority}
              onChange={(e) => updateScenario("priority", e.target.value as BusinessProfile["priority"])}
            >
              {PRIORITY_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRecalculate}
          disabled={recalculating}
          className="mt-4 rounded-sm bg-amber px-4 py-2 text-sm font-semibold text-marine-dark transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {recalculating ? "Recalculating…" : "Recalculate Survival Verdict"}
        </button>
      </Card>

      {latestVerdict && (
        <div>
          <h3 className="mb-3 text-sm font-semibold tracking-wide text-ink-muted uppercase">Recalculated Verdict</h3>
          <VerdictResultCard verdict={latestVerdict} />
        </div>
      )}

      <Card className="flex flex-col p-5">
        <h3 className="mb-3 text-sm font-semibold tracking-wide text-ink-muted uppercase">Ask BabySEA</h3>
        <div ref={scrollRef} className="mb-3 max-h-96 space-y-3 overflow-y-auto pr-1">
          {messages.map((m, i) => (
            <div key={i} className={`rounded-md border px-3 py-2 text-sm ${
              m.role === "user" ? "ml-8 border-marine/30 bg-marine/5" : "mr-8 border-hairline bg-paper"
            }`}>
              <p className="mb-1 text-xs font-semibold tracking-wide text-ink-muted uppercase">
                {m.role === "user" ? "You" : "BabySEA"}
              </p>
              <p className="whitespace-pre-wrap">{m.content}</p>
            </div>
          ))}
          {sending && <p className="mr-8 text-xs text-ink-muted italic">BabySEA is thinking…</p>}
        </div>

        <div className="flex gap-2 border-t border-hairline pt-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={`Ask about licensing, cost, or your fit in ${market.country}...`}
            className="flex-1 rounded-md border border-hairline bg-paper-raised px-3 py-2 text-sm focus:border-marine focus:outline-none"
          />
          <button
            type="button"
            onClick={handleSend}
            disabled={sending || !input.trim()}
            className="rounded-sm bg-marine px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-marine-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            Ask
          </button>
        </div>
      </Card>
    </div>
  );
}
