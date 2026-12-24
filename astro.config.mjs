import { existsSync, readdirSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { hasFilipino } from './src/config/language.ts';

/** Gives every public page a second address under /fil/. A file in src/pages/fil is used instead where there is one. */
const filipinoPages = {
  name: 'filipino-pages',
  hooks: {
    'astro:config:setup': ({ injectRoute }) => {
      for (const file of readdirSync('src/pages', { recursive: true, encoding: 'utf8' })) {
        if (!file.endsWith('.astro') || file.startsWith('fil/') || existsSync(`src/pages/fil/${file}`)) continue;
        const path = `/${file.replace(/(^|\/)index\.astro$|\.astro$/, '')}`;
        if (hasFilipino(path)) injectRoute({ pattern: `/fil${path}`, entrypoint: `./src/pages/${file}` });
      }
    },
  },
};

export default defineConfig({
  integrations: [react(), filipinoPages],
  trailingSlash: 'always',
  build: { assets: 'assets' },
  // Lessons are rendered by src/lessons/render.ts, so Astro need not highlight their picture blocks.
  markdown: { syntaxHighlight: false },
  // Scripts stay in their own files, because the security policy in public/_headers blocks inline ones.
  vite: { plugins: [tailwindcss()], build: { assetsInlineLimit: 0 } },
});
