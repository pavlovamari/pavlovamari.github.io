import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  output: 'static',
  site: process.env.ASTRO_SITE_URL || 'https://pavlovamari.github.io',
  base: process.env.ASTRO_BASE_PATH || '/',
  integrations: [sitemap()],
  devToolbar: { enabled: false },
});
