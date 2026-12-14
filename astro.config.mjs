import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  site: process.env.ASTRO_SITE_URL || undefined,
  base: process.env.ASTRO_BASE_PATH || '/',
  devToolbar: { enabled: false },
});
