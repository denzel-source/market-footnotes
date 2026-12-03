import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPosts, SITE } from '@/lib/site';

export async function GET(context: APIContext) {
  const posts = (await getPosts()).filter((p) => !p.data.draft);
  return rss({
    title: SITE.name,
    description: SITE.description,
    site: context.site!,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      link: `/blog/${post.id}/`,
      categories: [...post.data.tickers, ...post.data.tags],
    })),
  });
}
