# EQTY — Equity Group Holdings Plc

## Baseline and status

Record created 2026-11-25. Imported from existing site data `dist/data/EQTY.json`; no fresh source verification is implied. Profile date: 2026-10-23. Publication state: publish_with_warning. Story redevelopment: not started.

## Question

Can Equity's strong reported profitability and disclosed asset quality justify attention before its valuation inputs are approved?

## Current interpretation

The operating evidence is currently stronger than the valuation evidence. H1 2026 profitability and disclosed asset quality support a constructive operating view, but the candidate valuation range should not anchor a decision until its core assumptions are approved.

Confidence (inherited): medium.

## Evidence for and against

Consult `research.decision_layer` in the baseline file for claim types, verification states and source references. Preserve those distinctions; do not treat a review note as a verified fact.

## Developments to watch (inherited; not new events)

- Test whether profitability and the gross NPL ratio remain resilient in the next published results.
- Approve or replace the valuation's market inputs before treating the range as decision-grade.
- Complete the structural-action review before publishing adjusted price history.

## What would change the view

- A material weakening in ROE without a corresponding reduction in risk.
- A sustained deterioration in disclosed asset quality.
- An approved valuation materially below the current candidate range.

## Open evidence checks

- Candidate only — review pending
- Structural-action history is not verified complete
- Some quality characteristics require review or use a sector equivalent

## Next development action

Explain the business model, central tension and horizon-specific questions in plain language. Retain source dates, competing evidence and uncertainty. Validate mobile width, keyboard navigation, disclosures and links before approval.

## New-information intake

For each item record: observed date; event date; reporting period; public source URL; fact or hypothesis; verification state; affected claim; impact on interpretation/valuation; next action; resolution. No new items recorded at initialization.

## Change log

- 2026-11-25: Created baseline memory from existing site profile. No financial data changed.

## Consolidated review — 26 November 2026

Status meanings: resolved = specified evidence question answered; usable with caveats = bounded evidence available; open = dependency remains. A company pass is not a claim of complete verification.

| Area | Status | Finding | Next requirement |
| --- | --- | --- | --- |
| Dividends | usable_with_caveats | FY2022–25 annual dividends matched to reported EPS. | Verify payment status separately from declared annual amounts. |
| Earnings | usable_with_caveats | Reported earnings coverage calculated; recurring earnings not normalized. | Separate exceptional items and credit-cost movements before a sustainability conclusion. |
| Capital and funding | open | Existing H1 metrics retained; group, bank and insurance capital ratios must not be mixed. | Match regulatory scope, date and requirements across peers. |
| Valuation | open | BVPS selected for future scenarios; existing TBVPS-based amounts retain their labels. Beta deferred. | Recalculate from the reviewed model with BVPS and preserve input assumptions. |
| Material developments | usable_with_caveats | Q3 2026 results available; H1 retained for matched peer comparison. AGM approved insurance expansion subject to regulatory approvals. | Review capital allocation to insurance and reconcile Q3 peer periods. |
| Structural-action history | open | A complete historical corporate-action audit is not established. | Reconcile all relevant actions before treating the history as exhaustive. |

### Payout calculations

- FY2022: DPS 4 / reported EPS 11.9 = 33.6%. Source: https://equitygroupholdings.com/wp-content/uploads/2024/05/Equity-Group-Holdings-PLC-Annual-Report-and-Financial-Statements-for-the-Period-ended-31st-December-2023.pdf
- FY2023: DPS 4 / reported EPS 11.12 = 36.0%. Source: https://equitygroupholdings.com/wp-content/uploads/2024/05/Equity-Group-Holdings-PLC-Annual-Report-and-Financial-Statements-for-the-Period-ended-31st-December-2023.pdf
- FY2024: DPS 4.25 / reported EPS 12.34 = 34.4%. Source: https://equitygroupholdings.com/wp-content/uploads/2026/06/Equity-Group-Holdings-PLC-2025-Integrated-Report-and-Financial-Statements.pdf
- FY2025: DPS 5.75 / reported EPS 19.07 = 30.2%. Source: https://equitygroupholdings.com/wp-content/uploads/2026/06/Equity-Group-Holdings-PLC-2025-Integrated-Report-and-Financial-Statements.pdf

Dividend per share divided by reported EPS for the same financial year. NCBA FY2023 EPS is rounded to one decimal. Reported earnings are not normalized recurring earnings. The undistributed fraction is not regulatory capital headroom. Annual dividend totals do not prove individual payment dates.

Freshness and developments: https://equitygroupholdings.com/investor-relations/ lists Q3 results dated 17 November 2026. The 24 June AGM announcement approves insurance subsidiaries subject to regulatory approvals; not evidence of operational launch.

### BVPS recalculation — 26 November 2026
Executed research/notebooks/EQTY_BVPS_reviewed.ipynb. BVPS: 87.9819
Required return (provisional): 18.9 %
low 77.96 KES/share
base 122.51 KES/share
high 172.62 KES/share

Replaces prior range with explicitly defined deterministic ROE sensitivity, not a mechanical rename of TBVPS. Original model archived in profile previous_model. Beta pending.
