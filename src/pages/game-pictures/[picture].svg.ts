/** The pictures of the games. src/games/pictures.ts makes them. */
import type { APIRoute } from 'astro';
import { getGames } from '../../games/library';
import { picturesOf } from '../../games/pictures';

export const getStaticPaths = async () => [...picturesOf((await getGames()).map(({ facts }) => facts))].map(([picture, svg]) => ({ params: { picture }, props: { svg } }));
export const GET: APIRoute = ({ props }) => new Response(props.svg, { headers: { 'Content-Type': 'image/svg+xml' } });
