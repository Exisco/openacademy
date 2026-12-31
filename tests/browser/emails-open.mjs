// Serves the site as it is once the owner has filled in src/config/contact.ts, for new-lessons.spec.ts. playwright.config.ts starts it.
import { dev } from 'astro';

const contact = `export const dataContact = { name: 'Test Person', email: 'test@example.com' };
export const postalAddress = '1 Example Street, Manila';
export const lessonEmailsOpen = true;`;

await dev({
  server: { port: Number(process.argv[2]) },
  devToolbar: { enabled: false },
  vite: { plugins: [{ name: 'emails-open', enforce: 'pre', load: (id) => (id.split('?')[0].endsWith('/src/config/contact.ts') ? contact : undefined) }] },
});
