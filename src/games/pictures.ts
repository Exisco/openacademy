/**
 * The pictures of the games as files of their own, so that a phone fetches each one only when its step comes, and a game's page stays light.
 * A file holds all that its drawing points to. Its name changes with what it shows, so nobody sees an old one.
 */
import { createHash } from 'node:crypto';
import { drawings, drawn, places, sheet } from './drawings-7-to-10.ts';
import type { GameFile } from './format.ts';

/** Room around a thing, in its own units, because shades and hands go a little over its edge. */
export const room = 12;

const made = new Map<string, string>();
/** Keeps a picture for the page that serves them, and gives back its address. */
const keep = (name: string, names: string[], box: string, size: string, art: string) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" ${size} viewBox="${box}">${/<defs>.*<\/defs>/s.exec(sheet(names))![0]}${art}</svg>`;
  const file = `${name}-${createHash('sha256').update(svg).digest('hex').slice(0, 8)}`;
  made.set(file, svg);
  return `/game-pictures/${file}.svg`;
};
const addresses = new Map<string, string>();
const once = (name: string, make: () => string) => addresses.get(name) ?? addresses.set(name, make()).get(name)!;

/** A place, or a thing with a little room around it. */
export const pictureOf = (name: string) => once(name, () => {
  if (Object.hasOwn(places, name)) return keep(name, [name], '0 0 400 300', 'width="400" height="300"', drawn(name));
  const { w, h } = drawings[name];
  const wide = w + 2 * room, high = h + 2 * room;
  return keep(name, [name], `${-room} ${-room} ${wide} ${high}`, `width="${wide}" height="${high}"`, drawn(name));
});

/** The last step of a game, which is also its cover. */
export const coverOf = ({ place, things }: GameFile['finish']) => once(JSON.stringify([place, things]), () =>
  keep(`cover-${place}`, [place, ...things.map(({ art }) => art)], '0 0 400 300', 'width="400" height="300"', drawn(place) + things.map(({ art, at: [x, y] }) => {
    const { w, h } = drawings[art];
    return `<g transform="translate(${x - w / 2} ${y - h})">${drawn(art)}</g>`;
  }).join('')));

/** Every picture that the steps of these games show, by its file's name. */
export function picturesOf(games: GameFile[]) {
  for (const { steps, finish } of games) {
    coverOf(finish);
    for (const { place, things, play } of [...steps, { ...finish, play: undefined }]) {
      pictureOf(place);
      for (const { art, becomes } of things) for (const name of [art, becomes]) if (name) pictureOf(name);
      if (play?.kind === 'watch') for (const { art } of play.views) pictureOf(art);
    }
  }
  return made;
}
