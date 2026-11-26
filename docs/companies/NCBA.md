# NCBA — NCBA Group PLC

## Baseline and status

Record created 2026-11-25. Imported from existing site data `dist/data/NCBA.json`; no fresh source verification is implied. Profile date: 2026-10-28. Publication state: publish_with_warning. Story redevelopment: first draft implemented; browser validation pending.

## Question

Does NCBA Group PLC's H1 2026 operating evidence support a durable banking case once asset quality, funding and valuation limitations are considered?

## Current interpretation

NCBA’s H1 2026 issuer update reports KES 12.4bn profit after tax, 19.0% return on average equity, and a 10.5% non-performing-loan ratio. Higher impairment charges and the pending Nedbank transaction are material follow-ups; the transaction must remain separate from the standalone bank case.

Confidence (inherited): medium_low.

## Evidence for and against

Consult `research.decision_layer` in the baseline file for claim types, verification states and source references. Preserve those distinctions; do not treat a review note as a verified fact.

## Developments to watch (inherited; not new events)

- Track credit-loss charges and gross NPLs through the next reporting period.
- Keep the Nedbank transaction as a separately reviewed overlay.
- Replace provisional beta inputs before any valuation is published.

## What would change the view

- A sustained rise in credit losses or NPLs without stronger coverage would weaken the operating view.
- Material deterioration in funding, capital or liquidity would require a fresh assessment.

## Open evidence checks

- H1 2026 results are unaudited.
- The KES 63.99–113.01 standalone valuation range is candidate-only; common assumptions remain unapproved and no market price or upside is published.
- Dividend-history and structural-action coverage have not been assessed.
- Historical dividend and structural-action coverage is not assessed; no total-return claim is made.
- Market-price history, technical signals and upside are withheld pending publication-rights clearance.

## Next development action

Explain the business model, central tension and horizon-specific questions in plain language. Retain source dates, competing evidence and uncertainty. Validate mobile width, keyboard navigation, disclosures and links before approval.

## New-information intake

For each item record: observed date; event date; reporting period; public source URL; fact or hypothesis; verification state; affected claim; impact on interpretation/valuation; next action; resolution. No new items recorded at initialization.

## Change log

- 2026-11-25: Created baseline memory from existing site profile. No financial data changed.
- 2026-11-25: Story draft, plain-language terms and research-focus/horizon reading questions added on development branch. Keep transaction overlay and provisional valuation inputs distinct.

### 2026-11-25 intake: transaction completion

Official NCBA announcement dated 4 November 2026 states settlement completed on 3 November 2026; Nedbank owns 66%, NCBA remains NSE-listed with approximately 34% public holdings, and trading resumed on 3 November. Source: https://ncbagroup.com/wp-content/uploads/2026/11/Partial-Pro-Rata-Offer-by-Nedbank-Group-Limited-to-Acquire-Circa-66-of-NCBA-Group-PLCs-Issued-Share-Capital-.pdf

Impact: existing “pending transaction” language is stale. Update transaction status across narrative, warnings and watch items after consistency review. Do not infer synergies, change standalone valuation, or record offer consideration as a dividend. The October 19 newsroom headline says completed but describes future settlement; use the later formal announcement for settlement chronology.

Additional leads: issuer investor-relations page lists board appointments and October Fitch report; inspect underlying notices before summarising their implications. External calendars list Q3 results for 26 November 2026; schedule is unconfirmed by an issuer notice in this search, and no Q3 figures have been verified. Next action: check issuer results release when available.

- 2026-11-25: Expanded the pilot into three substantive lenses: business resilience, dividend durability and valuation. Each includes evidence or gaps, interpretation, near/long-term tests and conditions that change the view. Selected focus opens the corresponding disclosure. Dividend history remains unassessed and valuation remains provisional; no new financial figures asserted.

- 2026-11-25: Replaced NCBA rendered view with five-step reader and full-page mode. Story first, four formatted figures, balanced evidence, consolidated gaps, and local focus/horizon controls. Used verified 3 November completion chronology; omitted unverified regulatory/sector benchmarks and annualisation claims. Model shown as provisional tangible-book multiples. No production merge.

### 2026-11-25 dividend-history intake

User supplied NCBA_dividend_history_verified.csv: 13 rows. Treat row verification labels as supplied provenance, not an independent review. Distribution: {'amount_verified_dates_secondary': 4, 'verified': 3, 'secondary_only': 6}. The 2019 zero-cash row concerns a proposed replacement by bonus shares and must not be counted as a paid cash dividend. Do not apply historical adjustments until the corporate action and effective dates are verified.

Independently read issuer H1 release: declared 2026 interim KES 3.75 versus 2025 interim KES 2.50. Source: https://ncbagroup.com/blog/newsroom-article/ncba-group-plc-profit-after-tax-rises-to-kes-12-4-billion-in-h1-2026-results/ . No record/payment dates confirmed from that release. The annual-report web fetch exceeded the tool size limit; its contents were not independently reviewed.

Reader status changed to partly reviewed. Historical event counts and return calculations remain unchanged pending field-level verification. Next checks: issuer payment notices, annual-report dividend note (including planned versus actual 2025 interim payment), older primary sources and bonus-action chronology. CSV note gives October transaction completion; retain the separately verified 3 November settlement date instead. No full attachment uploaded into the public site.

- 2026-11-25: Integrated confirmed dividend declaration into the five-step story. Key tension is larger declared income alongside rising expected credit costs. Added calculated 50% interim increase and clearly conditional 1,000-share gross illustration. Persisted a separate declaration_review object; did not count declaration as a verified paid event, change total-return eligibility, or publish supplied secondary dates.

- 2026-11-25: Restored the low/base/high scenario chart inside the valuation discussion (step 5). Values and tangible-book multiples come directly from profile data; selecting valuation opens it automatically. Uses a shared zero baseline, explicit draft warning, and no unsupported current-price comparison.

## Consolidated review — 26 November 2026

Status meanings: resolved = specified evidence question answered; usable with caveats = bounded evidence available; open = dependency remains. A company pass is not a claim of complete verification.

| Area | Status | Finding | Next requirement |
| --- | --- | --- | --- |
| Dividends | usable_with_caveats | FY2023–25 annual amounts matched to reported EPS; FY2022 and full event dates remain open. | Verify payment status separately from declared annual amounts. |
| Earnings | usable_with_caveats | Reported earnings coverage calculated; recurring earnings not normalized. | Separate exceptional items and credit-cost movements before a sustainability conclusion. |
| Capital and funding | open | Existing H1 metrics retained; group, bank and insurance capital ratios must not be mixed. | Match regulatory scope, date and requirements across peers. |
| Valuation | open | BVPS selected for future scenarios; existing TBVPS-based amounts retain their labels. Beta deferred. | Recalculate from the reviewed model with BVPS and preserve input assumptions. |
| Material developments | usable_with_caveats | Formal notice confirms 66% Nedbank ownership, settlement and resumed trading on 3 November 2026; NCBA remains listed. | Track actual changes to strategy, distributions and trading liquidity; do not assume benefits. |
| Structural-action history | open | A complete historical corporate-action audit is not established. | Reconcile all relevant actions before treating the history as exhaustive. |

### Payout calculations

- FY2023: DPS 4.75 / reported EPS 13.0 = 36.5%. Source: https://ncbagroup.com/wp-content/uploads/2026/05/NCBA-Group-Plc-Annual-2025-Integrated-Report.pdf
- FY2024: DPS 5.5 / reported EPS 13.28 = 41.4%. Source: https://ncbagroup.com/wp-content/uploads/2026/05/NCBA-Group-Plc-Annual-2025-Integrated-Report.pdf
- FY2025: DPS 7.1 / reported EPS 14.2 = 50.0%. Source: https://ncbagroup.com/wp-content/uploads/2026/05/NCBA-Group-Plc-Annual-2025-Integrated-Report.pdf

Dividend per share divided by reported EPS for the same financial year. NCBA FY2023 EPS is rounded to one decimal. Reported earnings are not normalized recurring earnings. The undistributed fraction is not regulatory capital headroom. Annual dividend totals do not prove individual payment dates.

Payment evidence: annual-report AGM notice says FY2025 interim KES 2.50 paid 2 October 2025. Completion evidence: https://ncbagroup.com/wp-content/uploads/2026/11/Partial-Pro-Rata-Offer-by-Nedbank-Group-Limited-to-Acquire-Circa-66-of-NCBA-Group-PLCs-Issued-Share-Capital-.pdf . Prefer formal 4 November notice specifying settlement 3 November over promotional October completion language. Economic effects remain hypotheses.

### BVPS recalculation — 26 November 2026
Executed research/notebooks/NCBA_BVPS_reviewed.ipynb. BVPS: 79.8433
Required return (provisional): 18.25 %
low 63.87 KES/share
base 93.9 KES/share
high 127.75 KES/share

Replaces prior range with explicitly defined deterministic ROE sensitivity, not a mechanical rename of TBVPS. Original model archived in profile previous_model. Beta pending.
