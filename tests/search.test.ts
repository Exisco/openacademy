import { describe, expect, it } from 'vitest';
import { searchIn, split, type Item } from '../src/search/match';

const item = (title: string, grade: number, subject: string, about = '', more: Partial<Item> = {}): Item => ({
  path: `lessons/${title}/`, title, language: 'en', grade, gradeName: `Grade ${grade}`, term: 1, termName: 'Term 1', subject, words: [title, '', subject, about], ...more,
});
const search = searchIn([
  item('Shapes around us', 1, 'Mathematics Matematika math', 'Name triangles and squares.'),
  item('Count in jumps', 2, 'Mathematics Matematika math', 'Count by 2s, 20s and 100s.', { term: 2 }),
  item('Area with tiles', 3, 'Mathematics Matematika math', 'Cover shapes with 2 kinds of tiles.'),
  item('Roots and shoots', 4, 'Science Agham', 'Why the root of a plant matters.'),
  item('Spot a scam', 6, 'Life Skills', 'Notice the signs.', { term: undefined }),
  item('Mga pantig', 1, 'Reading Pagbasa', 'Hatiin ang salitâ.'),
]);
const titles = (query: string) => search(query).items.map((i) => i.title);

describe('search', () => {
  it('puts a match in the title before one in the description', () => expect(titles('shapes')).toEqual(['Shapes around us', 'Area with tiles']));
  it('finds a word from its start, and a plural from its single form', () => {
    expect(titles('triang')).toEqual(['Shapes around us']);
    expect(titles('plants')).toEqual(['Roots and shoots']);
  });
  it.each(['grade 2', 'Grade2', 'g2', 'baitang 2'])('reads "%s" as a grade, not as a number in the text', (query) => expect(titles(query)).toEqual(['Count in jumps']));
  it.each(['term 2', 'Termino 2'])('reads "%s" as a term', (query) => expect(titles(query)).toEqual(['Count in jumps']));
  it('joins a grade, a term and a subject', () => {
    expect(titles('grade 1 math')).toEqual(['Shapes around us']);
    expect(titles('math term 1 grade 3')).toEqual(['Area with tiles']);
    expect(titles('grade 9')).toEqual([]);
  });
  it('finds a game in every grade that it fits', () => {
    const game = item('Squeak', 0, 'Life Skills', 'Wash a plate.', { grade: undefined, grades: [2, 3, 4], isGame: true });
    expect(['grade 1 plate', 'grade 2 plate', 'grade 4 plate', 'plate'].map((query) => searchIn([game])(query).items.length)).toEqual([0, 1, 1, 1]);
  });
  it('finds subjects by their Filipino names, and ignores accents', () => {
    expect(titles('agham')).toEqual(['Roots and shoots']);
    expect(titles('salita')).toEqual(['Mga pantig']);
  });
  it.each([['shpaes', 'Shapes around us'], ['sciense', 'Roots and shoots'], ['matemathics', 'Shapes around us']])('forgives the spelling of "%s"', (query, title) => expect(titles(query)[0]).toBe(title));
  it('does not guess at a word it knows', () => expect(titles('roots')).toEqual(['Roots and shoots']));
  it('offers close matches when nothing has every word', () => expect(search('roots volcano')).toMatchObject({ close: true, items: [{ title: 'Roots and shoots' }] }));
  it('ignores small words beside others', () => {
    expect(search('a lesson about the roots')).toMatchObject({ close: false, items: [{ title: 'Roots and shoots' }] });
  });
  it('finds nothing for nonsense, spaces and signs', () => {
    for (const query of ['xqzvwk', '   ', '?!', '(']) expect(titles(query)).toEqual([]);
  });
  it('splits text into plain words', () => expect(split("Tala's ₱100, Señor!")).toEqual(['talas', '100', 'senor']));
});
