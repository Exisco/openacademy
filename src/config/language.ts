/**
 * The site's own language: menus, headings and pages. Every public page has an English address and
 * one for each other language, such as /fil/ and /ceb/, made from the same file in src/pages (see
 * astro.config.mjs). Lessons and exams keep the language they were written in, whichever the reader
 * chooses here.
 */
import { siteLanguages, type SiteLanguage } from '../curriculum/levels.ts';

/** The languages the English pages are translated into. */
export const translations = siteLanguages.filter((language) => language !== 'en');

/**
 * The teacher area, the preview's sample people, and the "not found" page, which says it in every language.
 * The privacy notice joins the translated pages once a lawyer has settled its English.
 */
const englishOnly = /^\/(teachers|privacy|samples|404)\b/;

export const isTranslated = (path: string) => !englishOnly.test(path);

export const languageOf = (path: string): SiteLanguage => translations.find((language) => path.startsWith(`/${language}/`)) ?? 'en';

/** The address of a page in this language. Give it the English address. */
export const pathIn = (language: SiteLanguage, path: string) => (language !== 'en' && isTranslated(path) ? `/${language}${path}` : path);

/** What a page needs to speak the reader's language: `to` for links between pages, `say` to choose words. */
export function speak({ pathname }: URL) {
  const language = languageOf(pathname);
  return {
    language,
    to: (path: string) => pathIn(language, path),
    say: <T>(words: Record<SiteLanguage, T>): T => words[language],
  };
}
