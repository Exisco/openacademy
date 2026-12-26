/** The pictures that other apps show beside our links. Base.astro names the one for each page. */
import type { APIRoute } from 'astro';
import { siteCeb, siteFil, site } from '../../config/site';
import { levels, siteLanguages, type SiteLanguage } from '../../curriculum/levels';
import { gradeTitle, subjectIn } from '../../curriculum/names';
import { getExams } from '../../exams/library';
import { getLessons } from '../../lessons/library';
import { cardPicture, type Card } from '../../sharing/card';

const taglines: Record<SiteLanguage, string> = { en: site.tagline, fil: siteFil.tagline, ceb: siteCeb.tagline };
const grades: Record<SiteLanguage, string> = { en: 'Grades 1 to 6', fil: 'Grade 1 hanggang 6', ceb: 'Grade 1 hangtod 6' };

export async function getStaticPaths() {
  const cards: Record<string, Card> = {};
  for (const language of siteLanguages) {
    cards[`home-${language}`] = { title: taglines[language], above: grades[language] };
    for (const { id: level } of levels.filter((l) => l.open)) cards[`${level}-${language}`] = { title: gradeTitle(language, level), above: taglines[language], level };
  }
  // A lesson and its exam keep their own language, whichever the site is in.
  for (const { plan } of await getLessons()) {
    cards[`lesson-${plan.id}`] = { title: plan.title, above: subjectIn(plan.language, plan.subject).name, level: plan.level };
  }
  for (const { id, title, language, subject, level } of await getExams()) {
    const name = subjectIn(language, subject).name;
    cards[`exam-${id}`] = { title, above: language === 'fil' ? `Pagsusulit sa ${name}` : `${name} practice exam`, level };
  }
  return Object.entries(cards).map(([card, props]) => ({ params: { card }, props }));
}

export const GET: APIRoute<Card> = async ({ props }) => new Response(new Uint8Array(await cardPicture(props)), { headers: { 'Content-Type': 'image/png' } });
