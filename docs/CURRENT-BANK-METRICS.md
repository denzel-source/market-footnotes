# Current bank metrics — 4 December 2026
Review only. Astro routes, page templates and layout unchanged.
Company fundamentals.metrics now owns the four comparison measures. fundamentals.metric_metadata records each measure's source, period, unit and state. banking-evidence.json retains metric definitions and narrative, not duplicate numeric cells.
banking.ts assembles the same public shape for company summaries, PeerBars and BankingCompare. Unknown/mixed periods, units, missing sources and invalid numeric values fail the build. Null remains missing, never zero.
This is migration of previously published values, not independent source verification. No claims of improved accuracy are made.
Existing public values retained; profile adjustments:
[
  {
    "ticker": "EQTY",
    "metric": "capital_adequacy_total_pct",
    "previous": null,
    "published": 18.7
  },
  {
    "ticker": "EQTY",
    "metric": "customer_deposits",
    "previous": null,
    "published": 1589419802000
  },
  {
    "ticker": "KCB",
    "metric": "capital_adequacy_total_pct",
    "previous": null,
    "published": 21
  },
  {
    "ticker": "COOP",
    "metric": "return_on_equity_pct",
    "previous": 22.02,
    "published": 22
  },
  {
    "ticker": "ABSA",
    "metric": "gross_npl_ratio_pct",
    "previous": null,
    "published": 10.1
  },
  {
    "ticker": "ABSA",
    "metric": "capital_adequacy_total_pct",
    "previous": null,
    "published": null
  }
]
Co-op 22.02 was retained here as migration history; the maintained published observation is 22.0, matching the existing display. Do not infer a fresh recalculation.
For a new reporting period, stage all related metrics, metadata and comparison definitions on a review branch. Do not replace individual company periods in production independently. Historical articles retain independent snapshots.
Current research beyond these four bank measures, comparison narrative, sector benchmarks and dividend summaries remain separate. This is not yet a universal data model or automatic narrative refresh.
Admin importer should update each value and its metadata together, preserve editorial text, and run the regression test before publication.
