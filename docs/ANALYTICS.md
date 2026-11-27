# Analytics setup — 26 November 2026

User selected GA plus Vercel behind consent. Vercel project dashboard already enabled; plain script integration requires no npm or build tool.

Consent v2 names both providers. Earlier refusals remain denied; earlier GA-only grants require a fresh choice. No analytics scripts load until allowance. Vercel beforeSend blocks events after withdrawal. Session fallback honors choices when localStorage is unavailable.

Vercel uses /_vercel/insights/script.js, documented backward-compatible endpoint, with automatic tracking disabled and explicit pageview calls for allowlisted hash routes. Query strings and unknown hash content are excluded. No custom events (Hobby plan). Pages are virtual analytics labels, not new website routes. Same-path navigation is deduplicated.

GA continues existing page and feedback-link measurement. Both reports are partial samples of consenting visitors, not all visits. Hosting requests include assets and bots and are not unique users. Historical rejected visits cannot be recovered.

Sources: https://vercel.com/docs/analytics/quickstart ; https://vercel.com/docs/analytics/package ; public vercel/analytics packages/web/src/generic.ts and utils.ts. Dashboard: https://vercel.com/denzel-source/marketfootnotes/analytics

## Superseding setup — basic traffic without opt-in
User explicitly requested Vercel without consent. Vercel now runs by default for site-level page loads only, with all paths normalized to /. No hash navigation or custom click events. GA remains opt-in. A separate basic-traffic opt-out lives in the privacy notice. Prior broad refusals from either legacy key suppress Vercel unless the visitor explicitly enables it. Counts can include reloads, blocks and visits omitted by opt-outs; not an exact count of people. Earlier company-level test data remain historical. This technical configuration is not a legal compliance certification.
