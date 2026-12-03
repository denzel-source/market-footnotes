# Research publishing and personalisation plan
Date: 3 December 2026. Review branch only. Admin implementation is being handled separately.
## 1. Consistent valuation publication — implemented for review
Company overview distinguishes published illustrations from an approved investment conclusion.
Scenarios requires explicit permission for exact NCBA/Equity/KCB values already used in public articles. Candidate status remains; no financial inputs changed. New values fail closed until reviewed.
Acceptance: overview and article agree; unknown tickers/new values do not render scenarios; existing illustrations remain visible.

## 2. Current research versus historical snapshots — next
Current company record: latest approved observations, each with metric ID, period, units, group scope, source and review status.
Article: immutable named research snapshot, with its own metrics, valuation-run ID, dividend records and source list. Corrections create revisions with an updated date and reason.
Comparison: choose compatible periods from approved observations; do not maintain duplicate current figures.
Migrate Scenarios and PayoutReview to snapshot IDs first. Articles must not silently change when a company record updates. Pinning currently gates publication but does not yet preserve a historical range when a source profile changes.
Keep narrative text owned by the editor; notebook imports propose numeric changes and must never overwrite it.
Acceptance: update current profit/scenarios; old article stays unchanged; current overview and comparison update together after review.

## 3. Protected draft previews — design agreed, not enabled
Existing getPosts shows drafts only in local development; ordinary preview builds exclude them.
Do not enable drafts on every preview automatically. First verify access protection for the preview deployment, then add an explicit preview-only build flag. Production must ignore that flag. Exclude preview pages from indexing and use preview canonical behaviour; robots directives are not access protection.
Default draft=true for new admin records; explicit publication required.
Acceptance: draft is accessible to authorised reviewer, absent from production HTML, feeds and sitemap; unauthorised requests cannot read the preview.
Coordinate with the admin developer before choosing authentication or deployment settings.

## 4. Consistent reading preferences — proposed interaction
One shared focus: business / income / value. One horizon: near / long.
Homepage -> company overview -> research story -> comparison retains choices in validated URL parameters. No database, no account, no profiling. Reset removes preferences and restores defaults. Never put holdings or personal financial information in URLs.
Controls show the selected focus visibly. Company cards keep links to all evidence.
- Business: start with operating results, problem loans and capital.
- Income: start with ordinary dividends, earnings coverage and retention; distinguish specials.
- Value: start with scenario assumptions, sensitivities and unavailable price comparisons.
Show a compact focused summary and next question before the full article. Provide 'Read all research' so risks and sources are never filtered out.
Horizon changes the next evidence question, not the underlying facts or an investment ranking.
First milestone: carry preferences to ReadingGuide and back/forward navigation. Then introduce focus-specific summaries on one company before extending to all.
Acceptance: income/near survives homepage -> company -> article -> comparison; reload preserves URL choices; invalid values fall back safely; reset works; keyboard navigation and mobile tested.

## 5. Admin handoff
Agree shared schema and field ownership before building import screens. Publication approvals, snapshots and preference labels should be editable through structured records eventually, not duplicated in components.
Use separate branches. No deployment to production until owner approves.
