/**
 * The Kindergarten lessons we plan to have, in the order the site shows them. A Kindergarten lesson is a picture
 * book that an adult and a child go through together, so it isn't in src/curriculum/catalogue.ts: it has no
 * subject, no exam, and it is in English and Filipino at once. Its file is src/content/kindergarten/<id>.yaml.
 *
 * `goals` are ids in src/curriculum/competencies/kinder.json. DepEd prints 31 goals, and every one is here.
 * `aim` is the small part that this lesson teaches.
 */
import type { SiteLanguage } from '../curriculum/levels.ts';

type Both = Record<'en' | 'fil', string>;

export interface Group {
  id: string;
  name: Record<SiteLanguage, string>;
  /** White text on it passes 4.5:1. */
  colour: string;
  /** What hangs on the wall of the Kinder room for this group: a scene, as in src/lessons/scenes.ts. */
  poster: string;
}

export const groups: Group[] = [
  { id: 'me-and-my-family', name: { en: 'Me and my family', fil: 'Ako at ang aking pamilya', ceb: 'Ako ug ang akong pamilya' }, colour: '#d8352a', poster: 'plain: woman 34 big, child-waving 66 big' },
  { id: 'my-community', name: { en: 'My community', fil: 'Ang aking komunidad', ceb: 'Ang akong komunidad' }, colour: '#0c7690', poster: 'plain: jeep 50 8 big' },
  { id: 'our-world', name: { en: 'Our world', fil: 'Ang ating mundo', ceb: 'Ang atong kalibotan' }, colour: '#1b7f45', poster: 'plain: rain-cloud 32 52, sun-big 72 58, flower-pot 52 big' },
  { id: 'numbers-and-shapes', name: { en: 'Numbers and shapes', fil: 'Mga bilang at hugis', ceb: 'Mga numero ug porma' }, colour: '#2b56c9', poster: 'plain: chick 18 big, chick 50 big, chick 82 big' },
  { id: 'stories-and-sounds', name: { en: 'Stories and sounds', fil: 'Mga kuwento at tunog', ceb: 'Mga istorya ug tingog' }, colour: '#a3357c', poster: 'plain: child-reading 34 big, cat 72 big' },
];

export interface PictureBook {
  id: string;
  group: string;
  title: Both;
  goals: string[];
  aim: string;
}

const books = (group: string, list: [id: string, en: string, fil: string, goals: string, aim: string][]): PictureBook[] =>
  list.map(([id, en, fil, goals, aim]) => ({ id, group, title: { en, fil }, goals: goals.split(' ').map((goal) => `k-${goal}`), aim }));

export const pictureBooks: PictureBook[] = [
  ...books('me-and-my-family', [
    ['how-do-i-feel', 'How do I feel?', 'Ano ang nararamdaman ko?', 't1-01', 'Name four feelings: happy, sad, angry and scared, and know that each one is okay.'],
    ['what-my-body-can-do', 'What my body can do', 'Ang kaya ng katawan ko', 't1-05', 'Name hands, feet, arms, eyes and ears, and say what each can do.'],
    ['my-name-and-my-familys-names', "My name and my family's names", 'Ang pangalan ko at ng pamilya ko', 't1-03', 'Say your own name and the names of people and things at home.'],
    ['who-is-in-my-family', 'Who is in my family?', 'Sino ang nasa pamilya ko?', 't1-01', 'Say who is in your family, whatever family you have.'],
    ['good-morning', 'Good morning!', 'Magandang umaga!', 't1-04', 'Greet people, and say please and thank you.'],
    ['i-take-care-of-my-body', 'I take care of my body', 'Inaalagaan ko ang katawan ko', 't1-06', 'Wash, brush, rest and tell an adult when a touch feels wrong.'],
    ['what-every-child-needs', 'What every child needs', 'Ang kailangan ng bawat bata', 't1-02', 'Know that every child has a right to food, a home, care, school and play.'],
  ]),
  ...books('my-community', [
    ['who-helps-us', 'Who helps us?', 'Sino ang tumutulong sa atin?', 't2-06', 'Name four helpers in the community and what each one does.'],
    ['jeep-boat-plane', 'Jeep, boat, plane', 'Jeep, bangka, eroplano', 't3-11', 'Say which rides go on land, on water and in the air.'],
    ['going-out-safely', 'Going out safely', 'Ligtas na paglabas', 't2-01', 'Hold hands, stop, look and listen before crossing.'],
    ['places-near-me', 'Places near me', 'Mga lugar na malapit sa akin', 't2-06', 'Name places in the community and what people do there.'],
    ['keep-our-street-clean', 'Keep our street clean', 'Panatilihing malinis ang kalye', 't2-04', 'Put rubbish in the right place and look after shared places.'],
    ['quiet-here-loud-there', 'Quiet here, loud there', 'Tahimik dito, maingay roon', 't2-10', 'Choose a quiet or a loud voice to fit the place.'],
    ['songs-and-feasts', 'Songs and feasts', 'Mga awit at pista', 't2-11', 'Enjoy and talk about a feast, a song and a dance from home.'],
  ]),
  ...books('our-world', [
    ['sun-or-rain-today', 'Sun or rain today?', 'Maaraw ba o maulan ngayon?', 't3-06', 'Say if it is sunny, rainy or windy, and what to wear or do.'],
    ['caring-for-plants-and-animals', 'Caring for plants and animals', 'Pag-aalaga ng halaman at hayop', 't3-13', 'Give a plant water and sun, give an animal food and water, and be gentle.'],
    ['mountains-sea-and-islands', 'Mountains, sea and islands', 'Bundok, dagat at mga pulo', 't3-01', 'Name mountains, sea, rivers and islands, and say what you like about them.'],
    ['our-flag-our-country', 'Our flag, our country', 'Ang ating watawat, ang ating bansa', 't3-04', 'Know the Philippine flag and stand still for it.'],
    ['drop-cover-hold', 'Drop, cover, hold', 'Yuko, kubli, kapit', 't3-08', 'Practise what to do in an earthquake.'],
    ['we-are-all-different', 'We are all different', 'Iba-iba tayong lahat', 't3-10', 'Notice what is different and what is the same, and be kind.'],
  ]),
  ...books('numbers-and-shapes', [
    ['where-is-miso', 'Where is Miso?', 'Nasaan si Miso?', 't2-09', 'Follow and say in, on and under.'],
    ['count-to-3', 'Count to 3', 'Magbilang hanggang 3', 't3-02', 'Count one, two and three things, touching each one once.'],
    ['count-to-6', 'Count to 6', 'Magbilang hanggang 6', 't3-02', 'Count up to six things and know that the last number says how many.'],
    ['count-to-10', 'Count to 10', 'Magbilang hanggang 10', 't3-02', 'Count up to ten things.'],
    ['more-or-less', 'More or less?', 'Mas marami o mas kaunti?', 't3-02', 'Match things one to one to see which group has more.'],
    ['put-together-take-away', 'Put together, take away', 'Pagsamahin, bawasan', 't3-02', 'Put small groups together and take some away, with real things.'],
    ['look-touch-tell', 'Look, touch, tell', 'Tingnan, hawakan, sabihin', 't1-07', 'Describe a thing by its size, shape, feel and use.'],
    ['colors-and-shapes', 'Colors and shapes', 'Mga kulay at hugis', 't2-07', 'Sort things at home by color, then by shape.'],
    ['sort-it', 'Sort it!', 'Pagbukud-bukurin!', 't3-07', 'Sort one set of things in two different ways.'],
    ['what-comes-next', 'What comes next?', 'Ano ang kasunod?', 't2-08', 'Copy a pattern and make one with things from home.'],
    ['which-way', 'Which way?', 'Saan papunta?', 't2-09', 'Show left and right, front and back.'],
    ['our-coins-and-bills', 'Our coins and bills', 'Ang ating mga barya at perang papel', 't3-03', 'Know our coins and bills, and what money is for.'],
    ['days-and-months', 'Days and months', 'Mga araw at buwan', 't2-02 t3-12', 'Say the days of the week in order, and know your birth month.'],
    ['draw-what-we-saw', 'Draw what we saw', 'Iguhit ang nakita natin', 't3-09', 'Show what you counted by drawing one mark for each.'],
  ]),
  ...books('stories-and-sounds', [
    ['what-is-that-sound', 'What is that sound?', 'Ano ang tunog na iyon?', 't2-05', 'Listen, and say what makes a sound that you know.'],
    ['first-next-last', 'First, next, last', 'Una, sunod, huli', 't2-03', 'Put three parts of a story in order.'],
    ['what-will-happen-next', 'What will happen next?', 'Ano ang mangyayari?', 't3-05', 'Guess what happens next, and say why.'],
    ['letter-sounds-1', 'Letter sounds: m, a, s, t', 'Tunog ng letra: m, a, s, t', 't2-05', 'Hear and say the sounds of m, a, s and t.'],
    ['letter-sounds-2', 'Letter sounds: f, n, e, b', 'Tunog ng letra: f, n, e, b', 't2-05', 'Hear and say the sounds of f, n, e and b.'],
    ['letter-sounds-3', 'Letter sounds: c, i, p, g', 'Tunog ng letra: c, i, p, g', 't2-05', 'Hear and say the sounds of c, i, p and g.'],
  ]),
];

export function getPictureBook(id: string): PictureBook {
  const book = pictureBooks.find((b) => b.id === id);
  if (!book) throw new Error(`"${id}" is not in src/kindergarten/plan.ts`);
  return book;
}
export function getGroup(id: string): Group {
  const group = groups.find((g) => g.id === id);
  if (!group) throw new Error(`Unknown Kindergarten group "${id}"`);
  return group;
}
