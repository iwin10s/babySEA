import type { MarketDataset } from "@/lib/data/schema";
import { Card } from "@/components/ui/Card";
import { FactConfidenceBadge } from "@/components/market/FactConfidenceBadge";
import { CATEGORY_ORDER, CATEGORY_LABELS } from "@/components/market/categoryOrder";

function SourceLink({ source_url }: { source_url: string }) {
  const isRealUrl = source_url.startsWith("http");
  if (isRealUrl) {
    return (
      <a
        href={source_url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-xs font-medium text-marine underline underline-offset-2"
      >
        Source ↗
      </a>
    );
  }
  return <span className="text-xs text-ink-muted italic">No verifiable source yet</span>;
}

export function ChecklistTab({ market }: { market: MarketDataset }) {
  const grouped = CATEGORY_ORDER.map((category) => ({
    category,
    items: market.regulatory_checklist.filter((item) => item.category === category),
  })).filter((group) => group.items.length > 0);

  return (
    <div className="space-y-8">
      <section>
        <h3 className="mb-3 text-sm font-semibold tracking-wide text-ink-muted uppercase">
          Requirements Checklist
        </h3>
        <div className="space-y-6">
          {grouped.map(({ category, items }) => (
            <div key={category}>
              <p className="mb-2 text-xs font-semibold tracking-wide text-marine uppercase">
                {CATEGORY_LABELS[category]}
              </p>
              <div className="space-y-2">
                {items.map((item) => (
                  <Card key={item.id} className="p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-ink-muted uppercase">{item.agency}</p>
                        <p className="font-medium">{item.requirement}</p>
                      </div>
                      <FactConfidenceBadge confidence_level={item.confidence_level} />
                    </div>
                    <p className="mt-2 text-sm text-ink-muted">{item.description}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-xs text-ink-muted">
                        {item.is_mandatory ? "Mandatory" : "Conditional / optional"}
                      </span>
                      <SourceLink source_url={item.source_url} />
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 className="mb-3 text-sm font-semibold tracking-wide text-ink-muted uppercase">
          Key Financial Facts
        </h3>
        <div className="grid gap-2 sm:grid-cols-2">
          {market.financial_facts.map((fact) => (
            <Card key={fact.id} className="p-4">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-medium">{fact.label}</p>
                <FactConfidenceBadge confidence_level={fact.confidence_level} />
              </div>
              <p className="font-numeric mt-1 text-lg font-semibold">
                {fact.value}
                {fact.unit ? <span className="ml-1 text-sm font-normal text-ink-muted">{fact.unit}</span> : null}
              </p>
              <div className="mt-1">
                <SourceLink source_url={fact.source_url} />
              </div>
            </Card>
          ))}
        </div>
      </section>

      {market.cultural_notes.length > 0 && (
        <section>
          <h3 className="mb-3 text-sm font-semibold tracking-wide text-ink-muted uppercase">
            Cultural &amp; Structural Notes
          </h3>
          <div className="space-y-2">
            {market.cultural_notes.map((note, i) => (
              <Card key={i} className="p-4">
                <p className="text-sm">{note.note}</p>
                <div className="mt-2 flex items-center justify-between">
                  <FactConfidenceBadge confidence_level={note.metadata.confidence_level} />
                  <SourceLink source_url={note.metadata.source_url} />
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
