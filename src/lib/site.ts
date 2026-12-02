import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import coverage from '@/data/coverage.json';

export const SITE = {
  name: 'Market Footnotes',
  tagline: 'Evidence before confidence',
  description:
    'Source-linked NSE company research with evidence, competing risks, sector context and explicit uncertainty.',
  feedbackUrl: 'https://forms.gle/uE35e9rHM5a6S6NP6',
  feedbackEmbedUrl:
    'https://docs.google.com/forms/d/e/1FAIpQLSd53Rrp6WPP9747se3JMKWsRbNQ9Vio00MPPMr3Z2opcgZYEw/viewform',
  gaMeasurementId: 'G-6GSN8RJFT2',
};

export type CoverageItem = (typeof coverage.companies)[number];

/**
 * Companies listed in src/data/coverage.json are the only ones published.
 * Add or remove a ticker there to show or hide its company page.
 */
export const coveredCompanies: CoverageItem[] = coverage.companies;
export const coverageAsOf = coverage.publication_as_of;
export const isCovered = (ticker: string) => coveredCompanies.some((c) => c.ticker === ticker);

/** Short story lines used on homepage company cards. */
export const companyStory: Record<string, string> = {
  COOP: 'Profits rose as loan losses fell.',
  ABSA: 'Funding got cheaper. Can profit keep growing?',
  SCOM: 'M-PESA keeps growing. Can Ethiopia cover its costs?',
  NCBA: 'A bigger dividend, with rising expected loan losses.',
  EQTY: 'Strong profitability. Can it last as lending risks change?',
  KCB: 'Improving loan quality, with more problem loans still to resolve.',
};

export const sectorTone = (sector: string) =>
  ({
    Banking: 'banking',
    'Energy & Utilities': 'energy',
    'Consumer Staples': 'staples',
    Agriculture: 'agriculture',
    Telecoms: 'telecom',
    Telecommunication: 'telecom',
    'Industrials & Materials': 'industrials',
    'Financial Infrastructure': 'financial-infrastructure',
  })[sector] ?? 'banking';

export const slugify = (value: string) =>
  value.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export async function getCompany(ticker: string) {
  return getEntry('companies', ticker.toLowerCase());
}

/** Published posts, newest first. Drafts are visible only in `npm run dev`. */
export async function getPosts() {
  const posts = await getCollection('posts', ({ data }) => import.meta.env.DEV || !data.draft);
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export const postsForTicker = (posts: CollectionEntry<'posts'>[], ticker: string) =>
  posts.filter((p) => p.data.tickers.includes(ticker));

export function sectorsFromCoverage() {
  const groups = new Map<string, CoverageItem[]>();
  for (const c of coveredCompanies) {
    if (!groups.has(c.sector)) groups.set(c.sector, []);
    groups.get(c.sector)!.push(c);
  }
  return [...groups].map(([name, companies]) => ({ name, slug: slugify(name), companies }));
}
