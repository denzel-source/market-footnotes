# Research backlog

Updated 2026-11-26. Manual tracker; not automatic monitoring. Working notes stay outside the published dist directory. Company records: docs/companies/. Sector record: docs/BANKING-PILOT.md. Public comparison inventory: dist/data/banking-evidence.json.

Framework: question → required evidence → source → comparison impact → acceptance test → status → dated decision.

| ID | Scope | Required addition | Evidence needed / acceptance test | Priority | Status |
| --- | --- | --- | --- | --- | --- |
| KCB-01 | KCB income | Resolve interim payment status | Issuer/exchange evidence distinguishes declaration, scheduled date and actual payment; do not infer payment from elapsed date | 1 | Partly resolved: issuer date verified; settlement unconfirmed |
| KCB-02 | KCB income | Complete ordinary vs special history | FY2022–FY2025 amounts tagged by financial year and payout type, with sources and coverage gaps | 1 | Amounts reviewed; payment/coverage caveats retained |
| NCBA-01 | NCBA income | Verify historical dividend dates | Reconcile supplied CSV against issuer notices; preserve amount/date verification separately | 1 | Partly reviewed |
| EQTY-01 | Equity income | Match payout record to earnings | FY2022–FY2025 dividends aligned with attributable earnings/EPS and share basis | 1 | FY2022–25 reported EPS matched; recurring earnings/capital open |
| BANK-01 | Three-bank income comparison | Assess payout sustainability | Matched ordinary dividends, attributable earnings, payout ratios and retained capital; specials excluded from recurring baseline | 1 | Blocked by company evidence |
| BANK-02 | Three-bank resilience | Align return and loan-risk definitions | ROE annualisation, equity basis, group scope, problem-loan classification and provision coverage reconciled | 1 | Open |
| BANK-03 | Three-bank capital | Fill comparable capital and funding measures | Same reporting dates and group/bank scope; no missing value treated as zero | 2 | Open |
| BANK-04 | Three-bank valuation | Align model bases | Ordinary vs tangible book, input dates and required-return assumptions identified and reconciled | 2 | Open |
| NCBA-02 | NCBA ownership | Assess post-acquisition implications | Public issuer disclosures on strategy, capital/distributions and ownership; separate confirmed changes from hypotheses | 2 | Open |
| SITE-01 | Guided pages | Complete browser/mobile QA | Navigation, focus/horizon, chart, source links and narrow-screen overflow checked | 1 | Pending |

For each resolved item append the source, reporting period, date reviewed, affected company/sector fields and decision. Update company data and sector findings together. Record rejected or insufficient evidence; do not erase the question. Complete this pilot's high-priority gaps before adding another comparable group, unless a new event changes priority.

## Change log

- 2026-11-26: Centralised company and sector dependencies. Moved KCB payment-refresh language out of the public income comparison; retained verification task KCB-01. No payment status upgraded.

- 2026-11-26: KCB-01 partly resolved: issuer-listed 10 November payment date confirmed, independent settlement remains open. KCB-02 partly resolved: ordinary/special totals reconstructed for FY2022, FY2024 and FY2025; FY2023 absence requires confirmation. Next phase aligns attributable EPS and capital before sustainability conclusions.

- 2026-11-26: KCB FY2023 no-dividend recommendation sourced to AGM notice. FY2024/FY2025 payout ratios calculated using rounded reported EPS; ordinary/special split sourced to annual report. Recurring-earnings normalization and capital headroom remain open; no sustainability clearance.

- 2026-11-26: Completed consolidated KCB gap triage; see company record for every category and unresolved dependency. Added group coverage/funding evidence, preserved missing group capital/TBVPS, and flagged Q3 availability without mixing peer periods. Company-level passes are now the default work unit.

## BVPS scenario decision — 26 November 2026

User selected BVPS as the default book-value basis for scenario work. TBVPS reconciliation is optional future research, not a prerequisite for these scenarios. Label P/B and BVPS accurately; retain source date, common-equity scope and share-count checks. Do not relabel existing TBVPS calculations as BVPS without recalculating. Beta verification is deferred and remains pending; existing proxy inputs are illustrative, not newly verified. KCB already uses BVPS, so its scenario amounts are unchanged. Latest BVPS reconciliation remains open.

## Peer review checkpoint — 26 November 2026

Equity and NCBA use the same six-category review table in their company records. Annual payout calculations are now available: EQTY FY2022–25, NCBA FY2023–25. NCBA FY2025 interim payment date confirmed by issuer; full historical dates remain incomplete. Ownership completion is resolved; economic implications remain open. Capital comparability, recurring-earnings normalization and BVPS model recalculation remain shared dependencies. Beta stays deferred. Do not treat a completed review pass as every evidence gap closed.

### 26 November: notebook recalculations
EQTY and NCBA deterministic BVPS sensitivities executed and saved in research/notebooks. Beta deferred. Previous TBV ranges retained for audit, not relabelled. NCBA supplied 13-row dividend CSV retrieved: mixed verification statuses retained, structural bonus lead not counted as cash. Remaining date checks are targeted source checks, not missing user input.
