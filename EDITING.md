# Editing the Market Footnotes blog

You can do everything below in the GitHub website. You don't need to install anything.

## How publishing works

1. Make your change on a new branch. On GitHub, choose **"Create a new branch for this commit"** when you save.
2. Open a pull request. Vercel posts a **preview link** on it after about a minute. Check your change there.
3. Merge the pull request. The live site updates a minute or two later.

If a post has a mistake in its settings (for example a missing title or a badly written date), the preview fails and the live site stays unchanged. Open the failed check on the pull request to see what needs fixing.

## Write a new post

1. Go to `src/content/posts/` and click **Add file → Create new file**.
2. Name the file with lowercase words and hyphens, ending in `.mdx`. For example, `kcb-q3-2026.mdx`. The name becomes the web address: `/blog/kcb-q3-2026`.
3. Paste this starter and fill it in:

```mdx
---
title: "KCB: what changed in the third quarter"
description: "One or two sentences. This appears on cards, in Google results and when the link is shared."
pubDate: 2026-12-15
eyebrow: "Banking · third quarter of 2026"
period: "KCB Group Plc · Nine months to 30 September 2026 · Unaudited"
tickers: ["KCB"]
sector: Banking
tags: ["banks", "dividends"]
draft: true
---

<Callout tone="warning">Research information, not a recommendation.</Callout>

## The story

Write normally here. A blank line starts a new paragraph.
**Bold text**, *italic text*, and [a link](https://example.com).

## Four numbers that matter

<Figures>
  <Figure label="Return on equity" value="21.1%">What the number means, in plain language.</Figure>
  <Figure label="Bad-loan ratio" value="15.1%">Explain it.</Figure>
</Figures>

## The good news and the worry

<Balance good="What went well." worry="What could go wrong." />

## What we don’t know yet

- First open question
- Second open question
```

4. Leave `draft: true` while you work. Drafts never appear on the live site. Change it to `draft: false` when the post is ready, then merge.

### The settings block (between the `---` lines)

| Setting | Required? | What it does |
| --- | --- | --- |
| `title` | Yes | The headline. Put it in quotes. |
| `description` | Yes | A short summary for cards and search results. |
| `pubDate` | Yes | The publication date, written `YYYY-MM-DD`. Posts are listed newest first. |
| `updatedDate` | No | Add this when you revise a post. It shows as "Updated …". |
| `eyebrow` | No | The small gold label above the title. |
| `period` | No | The reporting period shown under the title. |
| `tickers` | No | For example `["NCBA"]` or `["NCBA", "KCB"]`. The post then appears on those companies' pages. |
| `sector` | No | Used to suggest related posts. |
| `tags` | No | Small labels shown on the post. |
| `featured` | No | `true` pins the post near the top of the homepage. |
| `draft` | No | `true` hides the post from the live site. |

## Building blocks you can use in a post

| Block | What it looks like | How to write it |
| --- | --- | --- |
| Key numbers | A grid of number cards | `<Figures>` containing one `<Figure label="…" value="…">explanation</Figure>` per number |
| Good news / worry | Green and red panels side by side | `<Balance good="…" worry="…" />` |
| Note | A highlighted box | `<Callout title="Optional title" tone="info">…</Callout>`. `tone` can be `info`, `warning` or `caution`. |
| Read more | A section that opens when clicked | `<More title="Words used here">…</More>`. Add `open` to show it expanded. |
| Valuation chart | Low, base and high bars | `<Scenarios ticker="NCBA" snapshot="ncba-h1-2026-v1" />`. The figures come from the named article snapshot, so later profile updates do not rewrite the article. |
| Dividend table | Dividends compared with earnings | `<PayoutReview ticker="NCBA" snapshot="ncba-h1-2026-v1" />` |
| Reader questions | Focus and horizon dropdowns | Copy the `ReadingGuide` block, including its `import` line, from an existing post and change the questions. |

Keep one blank line before and after each block.

## Things to leave to the developer

- **Which companies are published.** This is controlled by `src/data/coverage.json`.
- **Company research profiles** in `src/content/companies/`. These hold working figures that are not all approved for publication.
- **The banking comparison figures** in `src/data/banking-evidence.json`.
- **Colours and fonts**, in `src/styles/global.css`.

## Historical research
Valuation and payout components require a registered snapshot matching the article and ticker. For a new reporting period, ask the research workflow to create a new snapshot; do not reuse the NCBA example for a different company or period. Corrections use a new revision and a visible correction note. See docs/ARTICLE-SNAPSHOTS.md.
