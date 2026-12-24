import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  integrations: [react()],
  trailingSlash: 'always',
  build: { assets: 'assets' },
  // Lessons are rendered by src/lessons/render.ts, so Astro need not highlight their picture blocks.
  markdown: { syntaxHighlight: false },
  // Scripts stay in their own files, because the security policy in public/_headers blocks inline ones.
  vite: { plugins: [tailwindcss()], build: { assetsInlineLimit: 0 } },
});
