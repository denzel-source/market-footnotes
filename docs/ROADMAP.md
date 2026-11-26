# Development roadmap

Updated 2026-11-25. Statuses describe implementation, not research clearance.

| Priority | Scope | Problem / hypothesis | Next action | Acceptance test | Status |
| --- | --- | --- | --- | --- | --- |
| 1 | Homepage + NCBA | Purpose and technical terms need clarity | Review guided story pilot | Reader can describe purpose, risk and next question; keyboard and mobile work | Draft implemented |
| 1 | NCBA | Credit risk, transaction and valuation assumptions require separate treatment | Recheck issuer filings and transaction announcements | Each new claim has date, public source and review state | Research pending |
| 1 | All companies | Preserve research continuity | Maintain company logs with every update | Every changed claim has rationale and source | Baselines created |
| 2 | All companies | Story depth inconsistent | Roll out reviewed story template after pilot feedback | Business, tension, evidence, risks and tests visible | Planned |
| 2 | Comparisons | Dense text obscures meaningful differences | Test small peer groups and horizon-specific questions | No universal winner; comparable periods and caveats explicit | Planned |
| 2 | Mobile | Panels can dominate the screen | Audit overflow and progressive disclosure | No horizontal page overflow at 360px; readable controls | Pending |
| 2 | Personalisation | Reading preferences need useful guidance | Extend pilot only after testing | Reset works; no database; no suitability claims | Pilot |
| 3 | Analytics | Testing should not contaminate public metrics | Review preview analytics behavior | Preview visits excluded or clearly separated | Pending |

For each proposed feature record the reader problem, evidence/feedback, hypothesis, scope, acceptance test, priority and decision. Append outcomes instead of erasing rejected ideas.

- 2026-11-25: Replaced prompt-only personalisation with a company-wide overview for all profiles: focus/horizon-specific interpretation, selected reported metrics, evidence gaps and next checks. Relevant supporting disclosures open first; all warnings remain accessible and full research can be expanded. No scores or suitability recommendations. Visual and interaction QA remains required.

- 2026-11-25: Simplified company entry to one takeaway, one judgement question and one next step. Figures, rationale, risks, company story and full research are now on-demand disclosures. Focus and horizon still drive the opening view; no evidence removed.

2026-11-26: Guided homepage hierarchy refreshed; see [shared framework](VALUATION-FRAMEWORK.md). KCB H1 BVPS refreshed but extracted statement balance-total discrepancy (KES 2m) remains open; beta deferred. Production unchanged.
