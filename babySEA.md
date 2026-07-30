# BabySEA — Product Spec & Data Requirements

## 1. The Idea, In One Paragraph

BabySEA is an AI-powered decision-support platform that helps ASEAN SMEs answer three questions: *are we ready to expand, which market fits us, and how do we actually enter it.* It works through two connected engines: a **Consolidation Engine** that pulls fragmented regulatory, cultural, and market information into one clear checklist for a specific business and target market, and a **Scenario Testing Engine** that takes the SME's actual business model (price point, format, capital) and produces a **Survival Verdict** — a score plus plain-language reasoning on whether that business would actually succeed in that market.

## 2. Problem Statement & How Might We

**Problem:** 79% of Malaysian SMEs are eager to expand overseas, but 34% are held back by a lack of knowledge or access to information about new markets — rising to 59% among Consumer Goods businesses specifically (UOB Business Outlook Study, 2024). As a result, expansion decisions are often expensive, slow, and highly uncertain.

**HMW:** How might we empower ASEAN SMEs to confidently identify, evaluate, and enter the right regional market — without the cost of consultants or the risk of guessing blind?

## 3. Core Product Flow

```
SME inputs business profile
        ↓
Consolidation Engine → Requirements Checklist
        ↓
Scenario Testing Engine → Survival Verdict (score + reasoning)
```

### Worked example (Malaysian F&B coffee chain → Singapore)

**Input:** sector (F&B/café), home market (Malaysia), current scale, product/price point, target market (Singapore)

**Output 1 — Requirements Checklist**, spanning every agency actually involved:
- **ACRA** — company incorporation, local resident director, SSIC code selection
- **URA / HDB** — Change of Use approval (required before food license)
- **SFA** — Food Shop Licence, hygiene/layout compliance, food handler certification
- **Singapore Customs / TradeNet** — importer registration, import permits per shipment (relevant if sourcing ingredients from Malaysia)
- **IRAS** — GST registration (mandatory above S$1M turnover), stamp duty on tenancy
- **MOM** — foreign worker quotas (Dependency Ratio Ceiling, e.g. 35% cap for F&B Work Permit holders)
- **NEA / SCDF** — ventilation/exhaust, grease trap, fire safety certificate
- **Optional/strategic** — Halal certification (MUIS), Liquor Licence (SPF), MRA/PSG grants

**Output 2 — Survival Verdict**
```
Market Entry Viability Score: 72/100 — Moderate-Strong Fit

Why it works: format fits local café culture, existing supply chain remains viable
Why it's capped: current price point under-positioned for Singapore's specialty tier;
  rent cost ~3.5x current outlets compresses margin at current pricing
What would improve it: reposition pricing upward; consider a smaller pilot format first
```

## 4. Full Feature Set

| Feature | What it does |
|---|---|
| Guided Business Profiling | Structured, plain-language onboarding wizard — sector, revenue, capital, priorities |
| Expansion Readiness Score | Flags whether the SME is capital/capability-ready before recommending a market |
| AI Market Matching | Ranks ASEAN markets by fit score, with plain-language reasoning (explainable AI, not a black box) |
| Comparative Market View | Side-by-side table of top markets — score, cost, regulatory ease, timeline |
| Requirements Checklist | Consolidated, market-specific regulatory/licensing/cultural checklist |
| Survival Verdict / Scenario Testing | Score + reasoning on whether the SME's specific business model would succeed in the target market |
| Regulatory Update Tracking | Ongoing monitoring of source changes post-entry (Phase 7 vision) |
| Financial Planning | Cost estimation, ROI projection, break-even analysis (Phase 4 vision) |

## 5. Data Needed & Where To Legally Get It

### Regulatory data (Tier 1 — high volatility, check weekly)

| Data | Source | Access |
|---|---|---|
| Company registration, SSIC codes | ACRA (BizFile+) | Public site; some data via data.gov.sg |
| Licensing requirements by business type | GoBusiness Licensing Portal | Public, browsable |
| Food business licensing | SFA (sfa.gov.sg) | Public site |
| Change of Use / planning approval | URA / HDB | Public site |
| Import permits, customs, GST on goods | Singapore Customs (TradeNet), IRAS | Public site |
| Foreign worker quotas, work passes | MOM | Public site |
| Structured/open datasets across agencies | **data.gov.sg** | **Public API — best option for machine-readable data** |

### Market & consumer data (Tier 2 — medium volatility, check quarterly)

| Data | Source | Access |
|---|---|---|
| Economic/demographic statistics | SingStat (Dept of Statistics Singapore) | Free, public, API via data.gov.sg |
| Industry/market reports | Enterprise Singapore | Free published reports |
| Consumer search interest | Google Trends (SG-filtered) | Free |
| Retail rental benchmarks | URA REALIS | Some free public data |
| Consumer behavior surveys | Nielsen, Rakuten Insight | Often paid; check university library access first |
| F&B industry data | Restaurant Association of Singapore, Singapore Tourism Board | Free published reports |
| Competitive landscape | Google Maps/Places listings, delivery platform listings | Publicly viewable; respect terms of service if scraping at scale |

### Cultural/structural data (Tier 3 — low volatility, review biannually)

Sourced from a mix of the above official sites plus reputable expansion-advisory guides (e.g. corporate services firms' public guides) — cross-check any secondary source against an official one before trusting it as fact.

## 6. System Architecture

```
Regulatory sources + Market/consumer sources
        ↓
Ingestion layer (API pulls + verified manual entry)
        ↓
Structured database (tagged by country, sector, type, source, date, confidence)
        ↓
AI reasoning layer (scoring model + LLM narration)
        ↓
Requirements Checklist  +  Survival Verdict
```

**Key design principle:** the LLM never generates regulatory facts from its own training data — it only retrieves and explains facts already verified in the structured database (retrieval-augmented generation / RAG). This is what prevents hallucinated permit requirements.

### Data refresh strategy

| Tier | Data type | Frequency | Method |
|---|---|---|---|
| 1 — High volatility | Regulations, fees, import rules, tax thresholds | Weekly automated check | API where available, scheduled scrape/diff-check otherwise |
| 2 — Medium volatility | Market reports, consumer trends, competitive landscape | Monthly/quarterly | Scheduled pulls from published reports |
| 3 — Low volatility | Cultural norms, structural facts | Biannual/annual | Manual review |

Every entry carries metadata: `source_url`, `date_retrieved`, `date_last_verified`, `confidence_level`, `expiry_flag`.

### Manual curation pipeline (for feeding in specific articles you find)

```
Find article/report → Extract structured facts (not raw text) →
Tag (country, category, source, date, confidence) →
Check for conflicts with existing data → Add to structured database
```

Intake format:
```
Fact: [specific claim]
Category: [regulatory / market / cultural / financial]
Country: [target market]
Source: [article name/URL]
Date: [publication date]
Confidence: [official / secondary / anecdotal]
```

Conflict rule: newer, more authoritative sources override older ones — but flag conflicts rather than silently overwriting.


## 8. Security & Compliance

- TLS/HTTPS in transit, AES-256 at rest, tenant-isolated multi-tenant database
- Data minimization — only send the LLM what a given task needs
- PDPA-compliant by design across Malaysia, Singapore, Thailand, Indonesia, Vietnam (each has its own regime)

## 9. Positioning

Not claiming to be "first" — academic research (DEEPEIA, 2025) confirms AI-driven market recommendation for SMEs is still an emerging field. BabySEA's differentiation is **integration** (no existing platform combines readiness assessment, AI market matching, regulatory checklist, and scenario testing in one tool) plus **explainability** (every recommendation comes with reasoning, not a black-box score).