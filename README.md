# Market Footnotes

Independent company research on NSE-listed companies, published as an Astro blog.

Stack: [Astro](https://astro.build) · React islands · Tailwind CSS v4 · [shadcn/ui](https://ui.shadcn.com) (Radix, Nova preset) · MDX.

To write or edit posts, see [EDITING.md](EDITING.md).

## Develop

```sh
npm install
npm run dev        # http://localhost:4321 (drafts are visible here)
npm run build      # static site in dist/
npm run preview    # serve the built site
npx astro check    # type and content-schema check
```

## Structure

| Path | What it is |
| --- | --- |
| `src/content/posts/` | Blog posts (`.mdx`). The file name is the URL slug. |
| `src/content/companies/` | Research profiles, one JSON per ticker, validated by `src/content.config.ts`. |
| `src/data/coverage.json` | Which companies are published (was `dist/data/index.json`). |
| `src/data/banking-evidence.json` | Figures and copy for `/sectors/banking`. |
| `src/components/mdx/` | Components usable inside posts (`Figures`, `Balance`, `Callout`, `More`, `Scenarios`, `PayoutReview`, `ReadingGuide`). |
| `src/components/ui/` | shadcn/ui components. Add more with `npx shadcn add <name>`. |
| `src/styles/global.css` | Brand theme (colours, fonts) mapped to shadcn tokens. |
| `src/scripts/analytics.ts` | Consent-gated Google Analytics + cookie-free Vercel counting (unchanged behaviour). |
| `docs/`, `research/` | Internal research notes; not published. |

## Publication rules carried over from the previous site

- Only tickers in `src/data/coverage.json` get a company page.
- Company pages render the published stories and approved source links only. Profiles also contain working values and internal warnings. Some provisional valuation scenarios have been published as clearly labelled illustrations; this does not approve their assumptions. Exact scenario values are gated by `src/lib/valuation-publication.ts`. Review new outputs before exposing them.
- Market-price history and technical indicators remain withheld.
- Old hash links (`/#NCBA`, `/#banking`, …) redirect to the new pages.

## Deploy (Vercel)

`vercel.json` sets the Astro framework preset, `npm run build`, and output `dist`. Set the `SITE_URL` environment variable to the production address so canonical URLs, the sitemap and RSS use it. Open a pull request to get a preview deployment; merging to `main` publishes.

Note: if npm refuses installs with `EALLOWSCRIPTS`, run the shadcn CLI from `./node_modules/.bin/shadcn` rather than `npx shadcn`.
