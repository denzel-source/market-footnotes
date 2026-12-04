# Article snapshots
Implemented 4 December 2026 on review/research-publication; production unchanged.

Current company research remains in src/content/companies and banking comparison data remains in src/data/banking-evidence.json. This step does not consolidate those two current-data sources.
Dated article prose and figure cards already live in MDX. Scenarios and PayoutReview now require an explicit snapshot ID and never load current company data.
Initial NCBA, Equity and KCB v1 snapshots preserve the existing branch values; this is migration, not fresh verification or a claim that the snapshot was captured on the article publication date. captured_at, profile_as_of and source_revision are separate.
Snapshot files contain public scenario, book-value and payout content only; they do not copy notebooks or whole profiles.

## Updates
- New company results: update the current profile and prepare a new article/snapshot with a new ID.
- Correct an older article: create a v2 snapshot, update that article's component references, updatedDate, and visible correction note explaining the change. Retain v1.
- Numeric imports must not overwrite article text or existing snapshot files.
- Register new snapshot IDs in src/lib/research-snapshots.ts. The admin importer should eventually own this registration.
- Article references with an unknown ID or wrong ticker fail the build rather than quietly showing live figures.
- The current overview still uses the explicit current-scenario publication gate from the previous change. Historical snapshots have independent display permission.
- No new valuation calculations, dates or financial conclusions were introduced.

## Remaining sequence
1. Consolidate current company and comparison observations with compatible period/scope keys.
2. Confirm access protection before enabling hosted draft previews.
3. Carry focus/horizon in validated links and test a focused summary on one company.
Admin developer should preserve snapshot IDs, separate capture/publication/reporting dates, and explicit owner publication.
