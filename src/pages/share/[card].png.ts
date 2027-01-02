/** The pictures that other apps show beside our links. Base.astro names the one for each page. */
import type { APIRoute } from 'astro';
import { siteCeb, siteFil, site } from '../../config/site';
import { levels, siteLanguages, type SiteLanguage } from '../../curriculum/levels';
import { areaIn, gradeTitle, subjectIn } from '../../curriculum/names';
import { getExams } from '../../exams/library';
import { getGames } from '../../games/library';
import { getPictureBooks } from '../../kindergarten/library';
import { getLessons } from '../../lessons/library';
import { cardPicture, type Card } from '../../sharing/card';

const taglines: Record<SiteLanguage, string> = { en: site.tagline, fil: siteFil.tagline, ceb: siteCeb.tagline };
const grades: Record<SiteLanguage, string> = { en: 'Kindergarten to Grade 6', fil: 'Kindergarten hanggang Grade 6', ceb: 'Kindergarten hangtod Grade 6' };
/** For the page with all the games. */
const games: Record<SiteLanguage, { title: string; above: string; play: string }> = {
  en: { title: 'Let’s play!', above: 'Free games', play: 'Play' },
  fil: { title: 'Maglaro tayo!', above: 'Mga libreng laro', play: 'Maglaro' },
  ceb: { title: 'Magdula ta!', above: 'Libreng mga dula', play: 'Magdula' },
};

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
  for (const { plan } of await getPictureBooks()) {
    for (const language of ['en', 'fil'] as const) cards[`lesson-${plan.id}-${language}`] = { title: plan.title[language], above: areaIn(language, 'kinder', plan.group), level: 'kinder' };
  }
  for (const { id, title, language, subject, level } of await getExams()) {
    const name = subjectIn(language, subject).name;
    cards[`exam-${id}`] = { title, above: language === 'fil' ? `Pagsusulit sa ${name}` : `${name} practice exam`, level };
  }
  // A game is in English, whichever language the site is in.
  const all = await getGames();
  for (const { id, facts } of all) cards[`game-${id}`] = { title: facts.title, above: facts.skill, game: { finish: facts.finish, play: games.en.play } };
  // Mulat's place is in this kitchen, so a new game doesn't change the picture.
  const { finish } = (all.find(({ id }) => id === 'washing-the-dishes') ?? all[0]).facts;
  for (const language of siteLanguages) {
    const { play, ...words } = games[language];
    cards[`games-${language}`] = { ...words, game: { finish, play, withMulat: true } };
  }
  return Object.entries(cards).map(([card, props]) => ({ params: { card }, props }));
}

export const GET: APIRoute<Card> = async ({ props }) => new Response(new Uint8Array(await cardPicture(props)), { headers: { 'Content-Type': 'image/png' } });
