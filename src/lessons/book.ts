/**
 * A story book inside a lesson, so the child needs no other book. Pages are split by a line
 * of three dashes. The first line of a page is its scene, and the rest is what the child reads.
 *
 *   ```book
 *   night: child 25
 *   Si Omi.
 *   ---
 *   night: child-scared 25, bear-shadow 70
 *   "Oso! Oso!"
 *   ```
 */
import type { Language } from '../curriculum/levels.ts';
import { PictureError } from './pictures.ts';
import { drawScene } from './scenes.ts';

export type BookPage = { name: string; art: string; label: string; words: string };

export function bookPages(source: string, language: Language): BookPage[] {
  return source.trim().split(/^---$/m).map((page, i) => {
    const name = `${language === 'fil' ? 'Pahina' : 'Page'} ${i + 1}`;
    const [scene, ...words] = page.trim().split('\n');
    const text = words.join('\n').trim();
    if (!text) throw new PictureError(`${name} of the book needs a scene on its first line and words under it.`);
    return { name, words: text, ...drawScene(scene, language, (message) => new PictureError(`${name}: ${message}`)) };
  });
}
