// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Set SITE_URL in Vercel once the production address is confirmed.
const site = process.env.SITE_URL || 'https://marketfootnotes.vercel.app';

export default defineConfig({
  site,
  integrations: [react(), mdx(), sitemap()],
  vite: { plugins: [tailwindcss()] },
});
