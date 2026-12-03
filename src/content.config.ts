import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Blog posts: one Markdown (.md) or MDX (.mdx) file per post in src/content/posts.
 * The file name becomes the URL: src/content/posts/ncba-h1-2026.mdx -> /blog/ncba-h1-2026
 */
const posts = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    /** One or two sentences shown on cards, in search results and social previews. */
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    /** Small label above the title, e.g. "Banking · first half of 2026". */
    eyebrow: z.string().optional(),
    /** Ticker(s) this post discusses. Links the post to the company page(s). */
    tickers: z.array(z.string()).default([]),
    sector: z.string().optional(),
    tags: z.array(z.string()).default([]),
    /** Shown under the title, e.g. "Six months to 30 June 2026 · Unaudited". */
    period: z.string().optional(),
    /** Set to true to hide a post from the live site while you work on it. */
    draft: z.boolean().default(false),
    /** Pin to the top of the homepage. */
    featured: z.boolean().default(false),
  }),
});

const sourceRef = z.object({ title: z.string().optional(), url: z.string().optional() }).loose();

const evidenceItem = z
  .object({
    title: z.string(),
    finding: z.string(),
    evidence_state: z.string().optional(),
    source_refs: z.array(sourceRef).optional(),
  })
  .loose();

/**
 * Company research profiles: one JSON file per ticker in src/content/companies.
 * These are maintained by the research workflow; only the key fields are validated.
 * Whether a profile is shown on the site is controlled by src/data/coverage.json.
 */
const companies = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/companies' }),
  schema: z
    .object({
      publication_as_of: z.string(),
      publication_state: z.string(),
      identity: z
        .object({ ticker: z.string(), company: z.string(), sector: z.string() })
        .loose(),
      research: z
        .object({
          fundamentals: z
            .object({
              period: z.string(),
              period_end: z.string().nullable().optional(),
              currency: z.string().default('KES'),
              verification_status: z.string().default(''),
              metrics: z.record(z.string(), z.number().nullable()),
              source: z
                .object({
                  title: z.string().optional(),
                  url: z.string().optional(),
                  approved_references: z.array(sourceRef).optional(),
                })
                .loose()
                .optional(),
            })
            .loose(),
          quality_assessment: z
            .array(
              z
                .object({
                  characteristic: z.string(),
                  value: z.number().nullable(),
                  unit: z.string().default(''),
                  state: z.string(),
                  sector_equivalent: z.string().nullable().optional(),
                  explanation: z.string(),
                })
                .loose(),
            )
            .default([]),
          valuation: z
            .object({
              label: z.string().optional(),
              state: z.string().optional(),
              currency: z.string().default('KES'),
              limitations: z.string().optional(),
              market_price_withheld: z.boolean().optional(),
              scenario: z
                .object({ low: z.number(), base: z.number(), high: z.number() })
                .nullable()
                .optional(),
            })
            .loose(),
          decision_layer: z
            .object({
              status: z.string(),
              as_of: z.string().optional(),
              research_question: z.string().optional(),
              current_view: z
                .object({ label: z.string(), confidence: z.string(), conclusion: z.string() })
                .optional(),
              evidence_for: z.array(evidenceItem).default([]),
              evidence_against: z.array(evidenceItem).default([]),
              watch_items: z.array(z.string()).default([]),
              invalidation_tests: z.array(z.string()).default([]),
              investor_lenses: z.record(z.string(), z.string()).default({}),
            })
            .loose()
            .optional(),
        })
        .loose(),
      income_return: z
        .object({
          coverage_status: z.string(),
          coverage_start: z.string().nullable().optional(),
          coverage_end: z.string().nullable().optional(),
          total_return_eligible: z.boolean().optional(),
          verified_cash_event_count: z.number().optional(),
          verified_event_count: z.number().optional(),
          structural_actions: z
            .object({ coverage_status: z.string(), note: z.string() })
            .loose()
            .optional(),
          events: z
            .array(
              z
                .object({
                  name: z.string(),
                  payment_date: z.string().nullable().optional(),
                  announcement_date: z.string().nullable().optional(),
                  amount_per_share: z.number().nullable().optional(),
                  currency: z.string().nullable().optional(),
                  return_treatment: z.string().nullable().optional(),
                })
                .loose(),
            )
            .default([]),
          payout_review: z
            .object({
              summary: z.string(),
              basis: z.string(),
              records: z.array(
                z
                  .object({
                    financial_year: z.number(),
                    dividend_per_share: z.number(),
                    reported_eps: z.number(),
                    calculated_payout_pct: z.number(),
                    source_url: z.string(),
                  })
                  .loose(),
              ),
            })
            .loose()
            .optional(),
        })
        .loose(),
      warnings: z.array(z.string()).default([]),
    })
    .loose(),
});

export const collections = { posts, companies };
