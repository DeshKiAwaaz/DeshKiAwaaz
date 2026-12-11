import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// The public address of the site. Change it when the real domain is ready.
export default defineConfig({
  site: 'https://deshkiawaaz.varadmodhekar.workers.dev',
  integrations: [sitemap()],
  build: { format: 'directory' },
});
