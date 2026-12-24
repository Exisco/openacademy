/**
 * The site's own language: menus, headings and pages. Every public page has an English address and
 * a Filipino one under /fil/, made from the same file in src/pages (see astro.config.mjs).
 * Lessons and exams keep the language they were written in, whichever the reader chooses here.
 */
import type { Language } from '../curriculum/levels';

/**
 * The teacher area, the preview's sample people, and the "not found" page, which says it in both languages.
 * The privacy notice joins the Filipino pages once a lawyer has settled its English.
 */
const englishOnly = /^\/(teachers|privacy|samples|404)\b/;

export const hasFilipino = (path: string) => !englishOnly.test(path);

export const languageOf = (path: string): Language => (/^\/fil\//.test(path) ? 'fil' : 'en');

/** The address of a page in this language. Give it the English address. */
export const pathIn = (language: Language, path: string) => (language === 'fil' && hasFilipino(path) ? `/fil${path}` : path);

/** What a page needs to speak the reader's language: `to` for links between pages, `say` to choose words. */
export function speak({ pathname }: URL) {
  const language = languageOf(pathname);
  return {
    language,
    to: (path: string) => pathIn(language, path),
    say: <T>(words: Record<Language, T>): T => words[language],
  };
}
