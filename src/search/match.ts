/**
 * Finds lessons, mixed exams and games for the words someone typed. It runs on the reader's device, so what
 * they look for is never sent anywhere. "Grade 2" and "Term 1" choose a grade and a term. Every other
 * word is looked up, and a word found nowhere is taken as a misspelling.
 */
export interface Item {
  /** From the home page of the reader's language, such as "lessons/count-to-100/". */
  path: string;
  title: string;
  /** The language of the title and the description, for screen readers. */
  language: string;
  about?: string;
  /** 0 for Kindergarten. A game has ages instead, in `gradeName`, and the `grades` that they fit. */
  grade?: number;
  grades?: number[];
  gradeName: string;
  /** Missing for our own topics, which belong to no term. */
  term?: number;
  termName?: string;
  subject: string;
  /** The lesson's practice exam. */
  exam?: string;
  /** Set when this is an exam that mixes several lessons. */
  isExam?: true;
  isGame?: true;
  /** Set when the lesson or its exam is ready for a teacher's review. /review-lessons/ lists these. */
  toReview?: true;
  /** Where words are looked up, from what matters most to least. */
  words: string[];
}

export interface Found {
  items: Item[];
  /** Nothing had every word, so these have only some of them. */
  close: boolean;
}

const weights = [8, 5, 3, 2];
/** Words that say nothing about a lesson. They count only when nothing else was typed. */
const small = new Set('a about an and ang at for how in is lesson lessons mga ng of og on sa sang the to ug with aralin leksyon'.split(' '));

export const split = (text: string): string[] =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/['’]/g, '').match(/[\p{L}\p{N}]+/gu) ?? [];

/** Edits needed to turn what was typed into the start of a word. Two swapped letters are one edit. */
function edits(typed: string, word: string): number {
  let before: number[] = [];
  let last = Array.from({ length: word.length + 1 }, (_, i) => i);
  for (let i = 1; i <= typed.length; i++) {
    const row = [i];
    for (let j = 1; j <= word.length; j++) {
      row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + (typed[i - 1] === word[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && typed[i - 1] === word[j - 2] && typed[i - 2] === word[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
    }
    [before, last] = [last, row];
  }
  return Math.min(...last);
}

/** 2 for the whole word, 1 for its start. "2" must not find "20", and "shapes" should find "shape". */
function fit(typed: string, word: string): number {
  if (typed === word) return 2;
  if (/^\d+$/.test(typed)) return 0;
  if (word.startsWith(typed)) return 1;
  return typed.length > 3 && typed.endsWith('s') && word === typed.slice(0, -1) ? 2 : 0;
}
function nearly(typed: string, word: string): number {
  const allowed = typed.length < 4 || /\d/.test(typed) ? 0 : typed.length < 8 ? 1 : 2;
  return allowed && word.length >= typed.length - allowed && edits(typed, word) <= allowed ? 1 : 0;
}

/** Gives back a function to search with, so that the items are split into words only once. */
export function searchIn(items: Item[]) {
  const all = items.map((item) => ({ item, fields: item.words.map(split) }));

  return (query: string): Found => {
    let grade: number | undefined;
    let term: number | undefined;
    const rest = split(query)
      .join(' ')
      .replace(/\b(?:grade|baitang|g) ?(\d+)\b/, (_, n) => ((grade = Number(n)), ''))
      .replace(/\b(?:term|termino) ?(\d+)\b/, (_, n) => ((term = Number(n)), ''));
    const typed = split(rest);
    const useful = typed.filter((word) => !small.has(word));
    const wanted = [...new Set(useful.length || grade || term ? useful : typed)];
    if (!wanted.length && !grade && !term) return { items: [], close: false };

    const here = all.filter(({ item }) => (!grade || item.grade === grade || item.grades?.includes(grade)) && (!term || item.term === term));
    const scores = here.map(() => ({ words: 0, points: 0 }));
    for (const word of wanted) {
      const test = all.some(({ fields }) => fields.some((field) => field.some((w) => fit(word, w)))) ? fit : nearly;
      here.forEach(({ fields }, i) => {
        const points = Math.max(0, ...fields.map((field, f) => weights[f] * Math.max(0, ...field.map((w) => test(word, w)))));
        if (points) scores[i].words++;
        scores[i].points += points;
      });
    }
    const most = Math.max(0, ...scores.map((s) => s.words));
    if (wanted.length && !most) return { items: [], close: false };
    const found = here.map(({ item }, i) => ({ item, ...scores[i] })).filter((s) => s.words === most);
    // Sorting keeps equal ones in the order given, which is the lesson plan's.
    return { items: found.sort((a, b) => b.points - a.points).map((s) => s.item), close: most < wanted.length };
  };
}
