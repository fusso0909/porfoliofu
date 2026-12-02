// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import preact from '@astrojs/preact';

const SITE = process.env.SITE_URL ?? 'https://porfoliofu.vercel.app';
// GitHub Pages serves from /porfoliofu/; Vercel serves from /. Undefined here
// means root, which is what Vercel needs.
const BASE = process.env.BASE_PATH ?? '/';

// https://astro.build/config
export default defineConfig({
  site: SITE,
  base: BASE,
  trailingSlash: 'ignore',
  integrations: [mdx(), preact({ compat: false }), sitemap()],
  build: {
    inlineStylesheets: 'auto',
    format: 'directory',
  },
});

