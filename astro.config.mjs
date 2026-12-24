import { existsSync, readdirSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { isTranslated, translations } from './src/config/language.ts';

/** Gives every public page an address in each other language, such as /fil/. A file in src/pages/fil is used instead where there is one. */
const translatedPages = {
  name: 'translated-pages',
  hooks: {
    'astro:config:setup': ({ injectRoute }) => {
      for (const file of readdirSync('src/pages', { recursive: true, encoding: 'utf8' })) {
        if (!file.endsWith('.astro') || translations.some((language) => file.startsWith(`${language}/`))) continue;
        const path = `/${file.replace(/(^|\/)index\.astro$|\.astro$/, '')}`;
        if (!isTranslated(path)) continue;
        for (const language of translations) {
          if (!existsSync(`src/pages/${language}/${file}`)) injectRoute({ pattern: `/${language}${path}`, entrypoint: `./src/pages/${file}` });
        }
      }
    },
  },
};

export default defineConfig({
  integrations: [react(), translatedPages],
  trailingSlash: 'always',
  build: { assets: 'assets' },
  // Lessons are rendered by src/lessons/render.ts, so Astro need not highlight their picture blocks.
  markdown: { syntaxHighlight: false },
  // Scripts stay in their own files, because the security policy in public/_headers blocks inline ones.
  vite: { plugins: [tailwindcss()], build: { assetsInlineLimit: 0 } },
});
