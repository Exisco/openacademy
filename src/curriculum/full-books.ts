/**
 * Where to read the whole of a long work, for lessons that retell only a scene. The lesson page shows
 * the link to parents and teachers, because Project Gutenberg is a library for all ages.
 * Add a book only when its author, translator and editor all died more than 50 years ago,
 * so that the text is free to use in the Philippines and not only in the United States.
 */
export interface FullBook { title: string; note: string; url: string }

const noli: FullBook = { title: 'Noli Me Tangere', note: 'in Tagalog by Pascual Poblete, with old spelling', url: 'https://www.gutenberg.org/ebooks/20228' };
const fili: FullBook = { title: 'El Filibusterismo', note: 'in Tagalog by Patricio Mariano, with old spelling', url: 'https://www.gutenberg.org/ebooks/47629' };
const florante: FullBook = { title: 'Florante at Laura', note: 'by Francisco Balagtas, with old spelling', url: 'https://www.gutenberg.org/ebooks/15845' };
const alice: FullBook = { title: "Alice's Adventures in Wonderland", note: 'by Lewis Carroll', url: 'https://www.gutenberg.org/ebooks/11' };
const prince: FullBook = { title: 'The Happy Prince and Other Tales', note: 'by Oscar Wilde', url: 'https://www.gutenberg.org/ebooks/902' };
const tempest: FullBook = { title: 'The Tempest', note: 'by William Shakespeare', url: 'https://www.gutenberg.org/ebooks/1540' };

export const fullBooks: Record<string, FullBook> = {
  'the-swing': { title: "A Child's Garden of Verses", note: 'by Robert Louis Stevenson', url: 'https://www.gutenberg.org/ebooks/136' },
  'alice-down-the-rabbit-hole': alice,
  'alice-at-the-tea-party': alice,
  'the-happy-prince-1': prince,
  'the-happy-prince-2': prince,
  'noli-ang-pag-uwi-ni-ibarra': noli,
  'noli-si-sisa-at-ang-mga-anak': noli,
  'noli-ang-guro-ng-bayan': noli,
  'fili-sa-bapor-tabo': fili,
  'fili-ang-klase-sa-pisika': fili,
  'florante-sa-gubat': florante,
  'florante-at-si-aladin': florante,
  'the-tempest-1': tempest,
  'the-tempest-2': tempest,
};
