/** The games, each with its address. */
import { getCollection } from 'astro:content';
import type { SiteLanguage } from '../curriculum/levels';

export const gameUrl = (id: string) => `/games/${id}/`;
export const getGames = async () => (await getCollection('games')).map(({ id, data }) => ({ id, facts: data }));
export type Game = Awaited<ReturnType<typeof getGames>>[number];
const agesWords: Record<SiteLanguage, (from: number, to: number) => string> = {
  en: (from, to) => `Ages ${from} to ${to}`,
  fil: (from, to) => `Edad ${from} hanggang ${to}`,
  ceb: (from, to) => `Edad ${from} hangtod ${to}`,
};
export const agesIn = (language: SiteLanguage, [from, to]: [number, number]) => agesWords[language](from, to);
/** In English, as the games are. */
export const agesOf = ({ facts }: Game) => agesIn('en', facts.ages);
