/** The games, each with its address. */
import { getCollection } from 'astro:content';

export const gameUrl = (id: string) => `/games/${id}/`;
export const getGames = async () => (await getCollection('games')).map(({ id, data }) => ({ id, facts: data }));
export type Game = Awaited<ReturnType<typeof getGames>>[number];
/** "Ages 7 to 10", in English, as the games are. */
export const agesOf = ({ facts: { ages: [from, to] } }: Game) => `Ages ${from} to ${to}`;
