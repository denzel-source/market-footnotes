# Analytics setup — 26 November 2026

User selected GA plus Vercel behind consent. Vercel project dashboard already enabled; plain script integration requires no npm or build tool.

Consent v2 names both providers. Earlier refusals remain denied; earlier GA-only grants require a fresh choice. No analytics scripts load until allowance. Vercel beforeSend blocks events after withdrawal. Session fallback honors choices when localStorage is unavailable.

Vercel uses /_vercel/insights/script.js, documented backward-compatible endpoint, with automatic tracking disabled and explicit pageview calls for allowlisted hash routes. Query strings and unknown hash content are excluded. No custom events (Hobby plan). Pages are virtual analytics labels, not new website routes. Same-path navigation is deduplicated.

GA continues existing page and feedback-link measurement. Both reports are partial samples of consenting visitors, not all visits. Hosting requests include assets and bots and are not unique users. Historical rejected visits cannot be recovered.

Sources: https://vercel.com/docs/analytics/quickstart ; https://vercel.com/docs/analytics/package ; public vercel/analytics packages/web/src/generic.ts and utils.ts. Dashboard: https://vercel.com/denzel-source/marketfootnotes/analytics
