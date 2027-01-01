/**
 * Every competency we have mapped from Kindergarten to Grade 6, one JSON file per grade in ./competencies/.
 * Text, headings, terms and weeks are as printed in DepEd's three-term Budget of Work (April 2026),
 * read on 2026-12-24 from the copies that CEAP hosts, not from DepEd's own files. That document
 * prints no codes. The Kindergarten list was read on 2026-12-26. DepEd calls its lines learning goals. `id` is ours and permanent. `weeks` is left out where the document sets none.
 *
 * Our edits: two Grade 3 English lines printed twice in Term 3 are kept once; three lines of Grade 4
 * GMRC, Term 3 week 1, are parts and not competencies; the Grade 6 TLE Term 3 heading "Industrial
 * Arts" is ours, because none is printed. Other printed spellings are kept.
 *
 * This list is for adults. The lessons teachers can write are in ./catalogue.ts.
 */
import type { Language } from './levels.ts';

/** A skill printed under a competency, with any printed under it in turn. */
export type Part = string | { text: string; parts: Part[] };

export interface Competency {
  id: string;
  term: 1 | 2 | 3;
  /** First and last week within the term. */
  weeks?: [number, number];
  /** The heading it is printed under. */
  domain: string;
  text: string;
  parts?: Part[];
  /** When it differs from the rest of the subject. */
  language?: Language;
}

export interface SubjectCompetencies {
  level: string;
  /** Ids of names in competencySubjectIn (./names.ts). GMRC is `gmrc` here, and part of `life-skills` in the lesson plan. */
  subject: string;
  language: Language;
  sources: string[];
  competencies: Competency[];
}

const files = import.meta.glob<Omit<SubjectCompetencies, 'level'>[]>('./competencies/*.json', { eager: true, import: 'default' });

/** One entry per grade and subject, in grade order. */
export const competencyLists: SubjectCompetencies[] = Object.entries(files)
  .sort(([a], [b]) => a.localeCompare(b))
  .flatMap(([file, subjects]) => subjects.map((subject) => ({ level: file.match(/([^/]+)\.json$/)![1], ...subject })));

/** The competency each planned lesson teaches. Our own topics have none. */
export const lessonCompetencies: Record<string, string> = {
  'shapes-around-us': 'g1-math-t1-01',
  'count-to-100': 'g1-math-t1-04',
  'read-and-write-numbers': 'g1-math-t1-05',
  'which-has-more': 'g1-math-t1-07',
  'make-ten': 'g1-math-t1-10',
  'put-together': 'g1-math-t1-11',
  'take-away': 'g1-math-t2-12',
  'count-by-2s-5s-10s': 'g1-math-t2-02',
  'coins-and-bills': 'g1-math-t3-06',
  'tell-the-time': 'g1-math-t3-11',
  'how-long-is-the-leaf': 'g1-math-t1-14',
  'our-week-of-weather': 'g1-math-t2-10',
  'mga-pantig': 'g1-rl-t1-02',
  'mga-salitang-magkatugma': 'g1-rl-t1-03',
  'unang-tunog': 'g1-rl-t1-05',
  'basahin-ang-salita': 'g1-rl-t1-10',
  'bigkasin-ang-tugma': 'g1-rl-t1-01',
  'ang-payong-ni-lena': 'g1-rl-t1-19',
  'paano-tumutubo-ang-munggo': 'g1-rl-t1-20',
  'skip-counting': 'g2-math-t1-07',
  'ordinal-numbers': 'g2-math-t1-09',
  'how-tall-is-my-plant': 'g2-math-t2-04',
  'draw-a-bar': 'g2-math-t2-07',
  'words-that-rhyme': 'g2-english-t1-01',
  'from-egg-to-butterfly': 'g2-english-t1-21',
  'words-for-finding-out': 'g2-english-t3-07',
  'pantig-sa-salita': 'g2-filipino-t1-03',
  'tunog-ng-alpabeto': 'g2-filipino-t1-01',
  'area-with-tiles': 'g3-math-t1-01',
  'numbers-to-10000': 'g3-math-t1-09',
  'what-living-things-need': 'g3-science-t2-05',
  'hard-shiny-stretchy': 'g3-science-t1-05',
  'high-frequency-words': 'g3-english-t1-03',
  'sight-words': 'g3-english-t1-01',
  'madalas-gamiting-salita': 'g3-filipino-t1-02',
  'basahin-sa-isang-tingin': 'g3-filipino-t1-01',
  'kinds-of-angles': 'g4-math-t1-01',
  quadrilaterals: 'g4-math-t1-05',
  'roots-and-shoots': 'g4-science-t1-09',
  'scientists-and-inventions': 'g4-science-t1-01',
  'literal-and-implied': 'g4-english-t1-03',
  'parts-of-a-story': 'g4-english-t1-01',
  'akda-at-karanasan': 'g4-filipino-t1-03',
  '24-hour-time': 'g5-math-t1-02',
  'multiply-fractions': 'g5-math-t1-08',
  'solid-liquid-gas': 'g5-science-t1-04',
  'water-cycle': 'g5-science-t3-10',
  'find-the-main-idea': 'g5-english-t1-01',
  'teksto-at-karanasan': 'g5-filipino-t1-03',
  'equivalent-ratios': 'g6-math-t1-17',
  tessellation: 'g6-math-t1-01',
  'how-plants-reproduce': 'g6-science-t1-11',
  'reversible-changes': 'g6-science-t1-03',
  'summarize-a-story': 'g6-english-t1-01',
  'akda-at-tunay-na-buhay': 'g6-filipino-t1-03',
  'ang-karanasan-ko': 'g1-lang-t1-01',
  'sumagot-at-magtanong': 'g1-lang-t1-02',
  'magkakaiba-tayo': 'g1-makabansa-t1-01',
  'ano-ang-komunidad': 'g2-makabansa-t1-01',
  'pagsunod-sunod-ng-pangyayari': 'g4-filipino-t1-01',
  'ang-agrikultura-at-paghahalaman': 'g4-epp-afa-fcs-ia-t1-01',
  'fact-or-opinion': 'g5-english-t1-02',
  'netiquette-sa-internet': 'g5-epp-ict-t1-01',
  'branches-of-fishery-arts': 'g6-tle-afa-fcs-ia-t1-01',
  'why-raise-fish': 'g6-tle-afa-fcs-ia-t1-02',
  'my-family-and-me': 'g2-gmrc-t1-01',
  'things-i-love-to-do': 'g3-gmrc-t1-01',
  'magsabi-ng-magkatugma': 'g1-rl-t1-04',
  'humingi-ng-tulong': 'g1-lang-t1-03',
  'words-i-know-at-once': 'g2-english-t1-03',
  'kasaysayan-ng-ating-pook': 'g3-makabansa-t1-01',
  'paano-magtanim': 'g4-epp-afa-fcs-ia-t1-02',
  'realidad-o-pantasya': 'g5-filipino-t1-01',
  'why-did-the-author-write-it': 'g6-english-t1-02',
  'who-helps-fish-raisers': 'g6-tle-afa-fcs-ia-t1-03',
  'i-can-think-and-care': 'g4-gmrc-t1-01',
  'tunog-ng-mga-letra': 'g1-rl-t1-06',
  'bumati-nang-magalang': 'g1-lang-t1-04',
  'karapatan-at-tungkulin': 'g1-makabansa-t1-02',
  'patinig-at-katinig': 'g2-filipino-t1-06',
  'area-by-multiplying': 'g3-math-t1-02',
  'science-around-us': 'g3-science-t1-01',
  'words-with-blends': 'g3-english-t1-02',
  'kilalanin-ang-web-browser': 'g5-epp-ict-t1-02',
  'ilarawan-ang-tagpuan': 'g6-filipino-t1-01',
  'what-makes-a-fish-raiser-succeed': 'g6-tle-afa-fcs-ia-t1-04',
  'i-take-care-of-my-life': 'g5-gmrc-t1-01',
  'sabihin-ang-nasa-isip': 'g1-lang-t1-05',
  'kilalanin-ang-mga-letra': 'g1-rl-t1-07',
  'ilarawan-ang-aking-komunidad': 'g2-makabansa-t1-02',
  'ako-at-ang-aking-bansa': 'g3-filipino-t1-03',
  'inventions-around-us': 'g4-science-t1-02',
  'make-an-outline': 'g4-english-t1-02',
  'tunog-na-naging-salita': 'g4-filipino-t1-02',
  'magtanim-kahit-walang-bakuran': 'g4-epp-afa-fcs-ia-t1-03',
  'a-good-home-for-fish': 'g6-tle-afa-fcs-ia-t1-05',
  'share-what-you-can-do': 'g6-gmrc-t1-01',
  'una-at-huling-tunog': 'g1-rl-t1-08',
  'ako-sa-guhit-at-simbolo': 'g1-lang-t1-06',
  'letter-names': 'g2-english-t1-04',
  'mga-pagbabago-sa-komunidad': 'g3-makabansa-t1-02',
  '12-and-24-hour-clocks': 'g5-math-t1-01',
  'what-is-matter': 'g5-science-t1-01',
  'verb-forming-suffixes': 'g5-english-t1-03',
  'pagwawangis-at-pagsasatao': 'g5-filipino-t1-02',
  'ligtas-na-paggamit-ng-search-engine': 'g5-epp-ict-t1-03',
  'parts-of-a-fish': 'g6-tle-afa-fcs-ia-t1-06',
  'making-a-new-friend': 'g1-gmrc-t1-02',
  'measure-and-draw-angles': 'g4-math-t1-02',
  'palitan-ang-isang-tunog': 'g1-rl-t1-09',
  'salita-para-sa-nakikita-ko': 'g1-lang-t1-07',
  'mahalaga-ang-bawat-isa': 'g1-makabansa-t1-03',
  'hanapin-ang-magkakatugma': 'g2-filipino-t1-02',
  'kabutihang-dulot-ng-paghahalaman': 'g4-epp-afa-fcs-ia-t1-04',
  'changes-of-state': 'g6-science-t1-01',
  'clues-in-punctuation-and-almanacs': 'g6-english-t1-03',
  'mga-kasabihang-pilipino': 'g6-filipino-t1-02',
  'keep-fish-healthy': 'g6-tle-afa-fcs-ia-t1-07',
  'my-family-keeps-me-well': 'g2-gmrc-t1-02',
  'cover-a-surface-with-shapes': 'g6-math-t1-02',
  'area-in-sq-cm-and-sq-m': 'g3-math-t1-03',
  'mga-salita-sa-paligid-ko': 'g1-rl-t1-11',
  'read-short-words': 'g2-english-t1-05',
  'ask-try-and-change': 'g3-science-t1-02',
  'words-about-my-region': 'g3-english-t1-04',
  'mga-salita-tungkol-sa-akin': 'g1-lang-t1-08',
  'mga-salita-sa-gmrc-at-makabansa': 'g3-filipino-t1-04',
  'mga-bumubuo-sa-komunidad': 'g2-makabansa-t1-03',
  'magpadala-ng-email-nang-ligtas': 'g5-epp-ict-t1-04',
  'raise-fish-step-by-step': 'g6-tle-afa-fcs-ia-t1-08',
  'my-family-saves-together': 'g3-gmrc-t1-02',
  'draw-triangles-and-quadrilaterals': 'g4-math-t1-03',
  'solve-time-problems': 'g5-math-t1-03',
  'ngalan-o-paglalarawan': 'g1-rl-t1-12',
  'bigkasin-ang-mga-pantig': 'g2-filipino-t1-07',
  'pag-ugnayin-ang-mga-ideya': 'g1-lang-t1-09',
  'paksa-at-mga-detalye': 'g4-filipino-t1-04',
  'pahalagahan-ang-ating-kasaysayan': 'g3-makabansa-t1-03',
  'mga-batas-at-tulong-sa-paghahalaman': 'g4-epp-afa-fcs-ia-t1-05',
  'harvest-fish-safely': 'g6-tle-afa-fcs-ia-t1-09',
  'burn-rust-or-rot': 'g4-science-t1-03',
  'friendly-words-for-friends': 'g4-english-t1-04',
  'tell-my-family-how-i-feel': 'g4-gmrc-t1-02',
  'circles-halves-and-quarters': 'g2-math-t1-01',
  'slide-flip-turn': 'g6-math-t1-03',
  'basahin-agad-at-unawain': 'g1-rl-t1-13',
  'who-is-telling-the-story': 'g4-english-t2-01',
  'three-states-of-matter': 'g5-science-t1-02',
  'sabay-sabay-tayong-bumigkas': 'g1-lang-t1-10',
  'formal-words-for-the-right-reader': 'g5-english-t1-04',
  'sundin-ang-mga-hakbang': 'g5-filipino-t1-04',
  'iba-iba-ang-pamilya': 'g1-makabansa-t2-01',
  'gumawa-ng-dokumentong-may-larawan': 'g5-epp-ict-t2-01',
  'sell-fish-safely': 'g6-tle-afa-fcs-ia-t1-10',
  'my-changing-self': 'g5-gmrc-t1-02',
  'talas-snack': 'g1-gmrc-t2-09',
  'this-is-me': 'g1-gmrc-t1-01',
  'the-broken-pot': 'g2-gmrc-t2-04',
  'the-new-neighbor': 'g3-gmrc-t1-06',
  'everyone-can-join': 'g4-gmrc-t2-09',
  'how-are-you-lolo-isko': 'g5-gmrc-t2-01',
  'when-someone-is-bullied': 'g6-gmrc-t2-01',
};
