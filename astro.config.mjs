// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Pages that must never appear in the XML sitemap (funnel / utility pages).
const NOINDEX_PATHS = ['/thanks/', '/offer/', '/my-offer/'];

export default defineConfig({
  site: 'https://ibuy585.com',
  // WordPress used trailing slashes; keep them so existing URLs don't change.
  trailingSlash: 'always',
  build: { format: 'directory' },
  output: 'static',
  integrations: [
    sitemap({
      filter: (page) => !NOINDEX_PATHS.some((p) => page.endsWith(p)),
    }),
  ],
  vite: { plugins: [tailwindcss()] },
});
