// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { site } from './src/data/site.ts';

// https://astro.build/config
export default defineConfig({
  // Wird für Canonical-URL, OG-Tags und JSON-LD genutzt. In src/data/site.ts pflegen.
  site: site.url,
  trailingSlash: 'never',
  build: { format: 'file' },
  vite: { plugins: [tailwindcss()] },
});
