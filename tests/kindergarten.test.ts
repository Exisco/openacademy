/** Checks the Kindergarten picture books: src/kindergarten/ and src/content/kindergarten/. */
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { competencyLists } from '../src/curriculum/competencies';
import { plannedLessons } from '../src/curriculum/catalogue';
import { plain, pictureBookSchema, spokenLines, voiceOf } from '../src/kindergarten/format';
import { getPictureBook, groups, pictureBooks } from '../src/kindergarten/plan';
import { drawScene } from '../src/lessons/scenes';

const folder = 'src/content/kindergarten';
const books = readdirSync(folder).map((file) => ({ id: file.replace('.yaml', ''), facts: pictureBookSchema.parse(parse(readFileSync(`${folder}/${file}`, 'utf8'))) }));
const goals = competencyLists.filter((list) => list.level === 'kinder').flatMap((list) => list.competencies.map((c) => c.id));

describe('the plan', () => {
  it('has a picture book for every DepEd goal, and names no other goal', () => {
    expect([...new Set(pictureBooks.flatMap((b) => b.goals))].sort()).toEqual([...goals].sort());
  });
  it('gives every book an address of its own', () => {
    // Picture books and lessons share the addresses under /lessons/.
    const ids = [...pictureBooks, ...plannedLessons].map((each) => each.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });
  it('puts every book in a group', () => {
    for (const { group } of pictureBooks) expect(groups.map((g) => g.id)).toContain(group);
  });
});

describe.each(books)('$id', ({ id, facts: { screens, ...facts } }) => {
  const kinds = screens.map((s) => s.kind);
  const taps = screens.filter((s) => s.kind === 'tap');

  it('opens with its cover, ends with something to do, and has a game, a question to answer aloud and pictures to find', () => {
    expect(getPictureBook(id)).toBeTruthy();
    expect([kinds[0], kinds.at(-1)]).toEqual(['cover', 'done']);
    for (const once of ['cover', 'done']) expect(kinds.filter((kind) => kind === once)).toHaveLength(1);
    expect(kinds).toContain('play');
    expect(kinds).toContain('say');
    expect(taps.length).toBeGreaterThanOrEqual(3);
  });
  it("doesn't keep the right picture in one place, or show the same picture twice", () => {
    expect(new Set(taps.map((s) => s.right)).size).toBeGreaterThan(1);
    for (const { pictures } of taps) for (const part of ['scene', 'en', 'fil'] as const) expect(new Set(pictures.map((p) => p[part])).size).toBe(pictures.length);
  });
  it('has a line for each picture of a game', () => {
    for (const s of screens) if (s.kind === 'play') expect(s.en.length).toBeGreaterThan(s.scenes.length - 1);
  });
  it('keeps what a child hears short', () => {
    for (const s of screens) for (const line of 'en' in s ? s.en : []) expect(plain(line).split(' ').length, line).toBeLessThanOrEqual(12);
  });
  it('is written in both languages', () => {
    expect(facts.about.en).not.toBe(facts.about.fil);
    for (const s of screens) if ('en' in s) s.en.forEach((line, i) => expect(line).not.toBe(s.fil[i]));
  });
});

it('has a recording for every English line, and no others', () => {
  const lines = books.flatMap(({ id, facts }) => spokenLines(getPictureBook(id).title.en, facts));
  const files = readdirSync('public/voice', { withFileTypes: true }).filter((file) => file.isFile() && file.name !== '.DS_Store').map((file) => file.name).sort();
  expect(files, 'Run `npm run kindergarten-voice`, as docs/MAINTAINING.md says').toEqual([...new Set(lines.map((line) => `${voiceOf(line)}.mp3`))].sort());
});

it('writes a drawing out once on a page that shows it in many scenes', () => {
  const fail = (message: string) => new Error(message);
  const drawn = new Set<string>();
  const [first, second] = ['day: child 20, dog 70', 'day: child 50'].map((scene) => drawScene(scene, 'en', fail, drawn).alone);
  expect(first).toContain('<g id="drawn-child">');
  expect(second).toContain('<use href="#drawn-place-day"/>');
  expect(second).toContain('<use href="#drawn-child"/>');
  expect(second).not.toMatch(/<path|\sid=/);
  expect(drawScene('day: child 50', 'en', fail).alone).not.toMatch(/<use|\sid=/);
});
