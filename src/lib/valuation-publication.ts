/**
 * Permission to display existing illustrative scenarios, not approval of model assumptions.
 * Exact values are pinned: a fresh notebook output requires a new publication review.
 * Historical snapshot migration is tracked in docs/RESEARCH-PUBLISHING-PLAN.md.
 */
const publishedIllustrations: Record<string, {low:number; base:number; high:number}> = {
  "NCBA": {
    "low": 63.87,
    "base": 93.9,
    "high": 127.75
  },
  "EQTY": {
    "low": 77.96,
    "base": 122.51,
    "high": 172.62
  },
  "KCB": {
    "low": 142.18,
    "base": 148.52,
    "high": 158.13
  }
};
export function canPublishScenarios(ticker: string, scenario: unknown): boolean {
 const approved = publishedIllustrations[ticker.toUpperCase()];
 if (!approved || !scenario || typeof scenario !== 'object') return false;
 const s = scenario as Record<string, unknown>;
 return (['low','base','high'] as const).every(k => typeof s[k] === 'number' && Number.isFinite(s[k]) && s[k] === approved[k]);
}
