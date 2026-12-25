/**
 * The fixed plan teachers contribute to: level > subject > lesson.
 * Teachers pick a lesson from this list; they cannot invent one.
 *
 * Competencies follow DepEd's MATATAG curriculum. Three rules:
 * - `code` only when DepEd prints one. The Mathematics guide prints none.
 * - `term` is when schools teach it (three terms since DepEd Order 009, s. 2026);
 *   `guideQuarter` is where the 2023 guide lists it. Leave either out if unchecked.
 * - Wording and terms were compared on 2026-12-24 with copies of DepEd's three-term Budget
 *   of Work that CEAP hosts, not with DepEd's own files. We shorten some competencies, so
 *   pages say "based on" and never quote them as DepEd's words. That document prints no codes.
 *
 * Grade 1 has no English or Filipino subject: it has Reading and Literacy, taught in
 * the child's first language, and Language, which ours teach in Filipino too. English and
 * Filipino start in Grade 2, Makabansa runs from Grade 1 to 3, and EPP (Grades 4 and 5)
 * becomes TLE in Grade 6. Science starts in Grade 3
 * (`scienceIdeas` below brings some into earlier lessons). Life Skills joins DepEd's
 * Good Manners and Right Conduct with topics of our own. DepEd teaches that subject in
 * Filipino; ours is in English by choice, so its competencies are our translations.
 *
 * Reading and Literature is ours and adds to DepEd's subjects. Its stages follow the order of
 * England's national curriculum: letter sounds, then smooth reading, then longer stories.
 * All its lessons are our own topics, so none claims a DepEd competency.
 */
import { getLevel, type Language } from './levels.ts';
import { topics } from './topics.ts';

export interface Subject {
  id: string;
  name: string;
  /** What it covers, when the name alone doesn't say. */
  about?: string;
  /** DepEd's name for the subject, when ours differs. */
  officialName?: string;
  /** DepEd's competencies are in Filipino, and we show our own English translation. */
  translated?: true;
}

export interface PlannedLesson {
  /** Permanent: used in web addresses, file names and draft ids. */
  id: string;
  level: string;
  subject: string;
  language: Language;
  title: string;
  term?: 1 | 2 | 3;
  guideQuarter?: 1 | 2 | 3 | 4;
  competency: { code?: string; text: string };
  /** Our own topic: `competency.text` is our aim for it, not DepEd's. */
  ownTopic?: true;
}

export const subjects: Subject[] = [
  { id: 'mathematics', name: 'Mathematics' },
  { id: 'science', name: 'Science' },
  { id: 'language', name: 'Language', about: 'Talking, listening, and sharing ideas in the language children know best. Schools teach it in Grade 1.' },
  { id: 'reading-and-literacy', name: 'Reading and Literacy' },
  { id: 'english', name: 'English' },
  { id: 'filipino', name: 'Filipino' },
  {
    id: 'reading-and-literature',
    name: 'Reading and Literature',
    about: 'Our own path to enjoying stories, added to the subjects that DepEd sets. It goes from letter sounds, to reading aloud smoothly, to longer stories.',
  },
  { id: 'makabansa', name: 'Makabansa', about: 'Myself, my family, my school, my community and being Filipino.' },
  {
    id: 'epp',
    name: 'EPP',
    about: 'Edukasyong Pantahanan at Pangkabuhayan: gardening, caring for myself and my home, making things and using computers.',
    officialName: 'Edukasyong Pantahanan at Pangkabuhayan (EPP)',
  },
  {
    id: 'tle',
    name: 'TLE',
    about: 'Technology and Livelihood Education: raising fish, running a home, making things and using computers.',
    officialName: 'Technology and Livelihood Education (TLE)',
  },
  {
    id: 'life-skills',
    name: 'Life Skills',
    about: "Good manners and values, based on DepEd's Good Manners and Right Conduct (GMRC), and financial literacy topics of our own.",
    officialName: 'Good Manners and Right Conduct (GMRC)',
    translated: true,
  },
];

type Timing = Pick<PlannedLesson, 'term' | 'guideQuarter'>;

const lesson =
  (subject: string, language: Language) =>
  (grade: number, id: string, title: string, text: string, timing: Timing, code?: string): PlannedLesson => ({
    id, level: `grade-${grade}`, subject, language, title, ...timing, competency: { text, ...(code && { code }) },
  });

const math = lesson('mathematics', 'en');
const science = lesson('science', 'en');
const reading = lesson('reading-and-literacy', 'fil');
const english = lesson('english', 'en');
const filipino = lesson('filipino', 'fil');
const language = lesson('language', 'fil');
const makabansa = lesson('makabansa', 'fil');
const epp = lesson('epp', 'fil');
const tle = lesson('tle', 'en');

const values = lesson('life-skills', 'en');
const own = (subject: string, language: Language) => (grade: number, id: string, title: string, aim: string): PlannedLesson => ({
  ...lesson(subject, language)(grade, id, title, aim, {}), ownTopic: true,
});
const money = own('life-skills', 'en');
/** Reading and Literature, by the language of the story. */
const kuwento = own('reading-and-literature', 'fil');
const story = own('reading-and-literature', 'en');

const t1q1: Timing = { term: 1, guideQuarter: 1 };

export const plannedLessons: PlannedLesson[] = [
  math(1, 'shapes-around-us', 'Shapes around us', 'Identify simple 2-dimensional shapes (triangle, rectangle, square) of different size and in different orientation.', t1q1),
  math(1, 'count-to-100', 'Count to 100', 'Count up to 100.', t1q1),
  math(1, 'read-and-write-numbers', 'Read and write numbers to 100', 'Read and write numerals up to 100.', t1q1),
  math(1, 'which-has-more', 'Which has more?', 'Compare two numbers up to 20.', t1q1),
  math(1, 'make-ten', 'Many ways to make 10', 'Compose and decompose numbers up to 10 using concrete materials.', t1q1),
  math(1, 'put-together', 'Put together to add', 'Illustrate addition of numbers with sums up to 20 using a variety of concrete and pictorial models.', t1q1),
  math(1, 'take-away', 'Take away to subtract', 'Illustrate subtraction involving numbers up to 20 using a variety of concrete and pictorial models.', { term: 2, guideQuarter: 2 }),
  math(1, 'count-by-2s-5s-10s', 'Count by 2s, 5s and 10s', 'Count by 2s, 5s and 10s up to 100.', { term: 2, guideQuarter: 2 }),
  math(1, 'coins-and-bills', 'Our coins and bills', 'Recognize coins (excluding centavo coins) and bills up to ₱100 and their notations.', { term: 3, guideQuarter: 3 }),
  math(1, 'tell-the-time', 'Tell the time', 'Read and write time by the hour, half hour, and quarter hour using an analog clock.', { term: 3, guideQuarter: 3 }),
  math(1, 'how-long-is-the-leaf', 'How long is the leaf?', 'Measure the length of an object and the distance between two objects using non-standard units.', { term: 1 }),
  math(1, 'our-week-of-weather', 'Our week of weather', 'Interpret a pictograph without a scale.', { term: 2 }),
  reading(1, 'bigkasin-ang-tugma', 'Bigkasin natin ang tugma', 'Chant rhymes and poems.', { term: 1 }),
  reading(1, 'mga-pantig', 'Hatiin ang salita sa pantig', 'Segment a two to three syllable word into its syllabic parts.', t1q1, 'RL1PA-I-2'),
  reading(1, 'mga-salitang-magkatugma', 'Mga salitang magkatugma', 'Identify rhyming words in nursery rhymes, poems, and chants.', t1q1, 'RL1PA-I-3'),
  reading(1, 'unang-tunog', 'Ang unang tunog', 'Identify initial sounds (vowels, consonants, and semi-vowels, if any).', t1q1, 'RL1PA-I-5'),
  reading(1, 'basahin-ang-salita', 'Basahin ang salita', 'Sound out words accurately.', t1q1, 'RL1PWS-I-5'),
  reading(1, 'ang-payong-ni-lena', 'Ang payong ni Lena', 'Comprehend stories.', t1q1, 'RL1CAT-I-1'),
  reading(1, 'paano-tumutubo-ang-munggo', 'Paano tumutubo ang munggo?', 'Comprehend informational text.', t1q1, 'RL1CAT-I-2'),
  language(1, 'ang-karanasan-ko', 'Ang karanasan ko', 'Talk about one’s personal experiences.', { term: 1 }),
  language(1, 'sumagot-at-magtanong', 'Sumagot at magtanong', 'Participate in classroom interactions using verbal and non-verbal responses.', { term: 1 }),
  makabansa(1, 'magkakaiba-tayo', 'Magkakaiba tayo', 'Nailalarawan na ang bawat tao ay may iba’t ibang katangiang pisikal, pangangailangan, interes at kakayahan.', { term: 1 }),

  math(2, 'skip-counting', 'Count in jumps', 'Count by 2s, 5s, 10s, 20s, 50s, and 100s (not beyond 1000).', { term: 1 }),
  math(2, 'ordinal-numbers', 'First to twentieth', 'Describe the position of objects using ordinal numbers up to 20th.', { term: 1 }),
  math(2, 'how-tall-is-my-plant', 'How tall is my plant?', 'Solve problems involving length and distance.', { term: 2 }),
  math(2, 'draw-a-bar', 'Draw a bar to solve it', 'Solve problems (given orally or in pictures) involving subtraction where both numbers are less than 100, with and without regrouping.', { term: 2 }),
  english(2, 'words-that-rhyme', 'Words that rhyme', 'Recognize rhymes in chants, poems, and stories heard.', t1q1, 'EN2PA-I-1'),
  english(2, 'from-egg-to-butterfly', 'From egg to butterfly', 'Note significant details in grade-level informational texts.', { term: 1 }),
  english(2, 'words-for-finding-out', 'Words for finding out', 'Use content-specific words: Science (basic terminologies).', { term: 3 }),
  filipino(2, 'pantig-sa-salita', 'Ilang pantig?', 'Natutukoy ang mga pantig sa salita (isa hanggang dalawang pantig).', t1q1),
  filipino(2, 'tunog-ng-alpabeto', 'Ang tunog ng mga titik', 'Natutukoy ang tunog ng Alpabetong Filipino.', { term: 1 }),
  makabansa(2, 'ano-ang-komunidad', 'Ano ang komunidad?', 'Naipaliliwanag ang konsepto ng komunidad.', { term: 1 }),

  math(3, 'area-with-tiles', 'Find the area with tiles', 'Illustrate and estimate the area of a square or rectangle using square tile units.', { term: 1 }),
  math(3, 'numbers-to-10000', 'Numbers up to 10 000', 'Read and write numbers up to 10 000 in numerals and in words.', { term: 1 }),
  science(3, 'what-living-things-need', 'What living things need', 'Identify the basic needs of all living things, such as air, food, water, and shelter.', { term: 2 }),
  science(3, 'hard-shiny-stretchy', 'Hard, shiny or stretchy?', 'Describe the physical properties of solid materials, such as hard, shiny, or stretchable.', { term: 1 }),
  english(3, 'high-frequency-words', 'Words you see often', 'Identify high-frequency words accurately.', t1q1, 'EN3VWK-I-1'),
  english(3, 'sight-words', 'Read it in one look', 'Identify sight words.', { term: 1 }),
  filipino(3, 'basahin-sa-isang-tingin', 'Basahin sa isang tingin', 'Natutukoy ang sight words na kabilang sa Filipino.', { term: 1 }),
  filipino(3, 'madalas-gamiting-salita', 'Mga salitang madalas gamitin', 'Natutukoy nang wasto ang mga salitang madalas gamitin.', t1q1),

  math(4, 'kinds-of-angles', 'Right, acute and obtuse angles', 'Illustrate different angles (right, acute, and obtuse) using models.', t1q1),
  math(4, 'quadrilaterals', 'Shapes with four sides', 'Differentiate different quadrilaterals.', t1q1),
  science(4, 'roots-and-shoots', 'Roots and shoots', 'Observe the root and shoot system in plants and describe why they are important.', { term: 1 }),
  science(4, 'scientists-and-inventions', 'Scientists and their inventions', 'Use information from secondary sources to identify a famous Filipino and/or foreign scientist and their invention/s.', { term: 1 }),
  english(4, 'literal-and-implied', 'What a word says and what it suggests', 'Use words with literal (denotative) and implied (connotative) meanings in sentences.', t1q1, 'EN4SW-I-1'),
  english(4, 'parts-of-a-story', 'The parts of a story', 'Noting important elements of a story (story grammar).', { term: 1 }),
  filipino(4, 'akda-at-karanasan', 'Ang kuwento at ang karanasan ko', 'Naiuugnay ang kaisipan ng akda sa sariling karanasan.', t1q1),
  filipino(4, 'pagsunod-sunod-ng-pangyayari', 'Pagsunod-sunurin ang mga pangyayari', 'Napagsusunod-sunod ang mga pangyayaring hindi bababa sa anim.', { term: 1 }),
  epp(4, 'ang-agrikultura-at-paghahalaman', 'Ang agrikultura at ang mga sangay ng paghahalaman', 'Natatalakay ang kahulugan ng agrikultura at mga sangay nito sa paghahalaman.', { term: 1 }),

  math(5, '24-hour-time', '12-hour and 24-hour time', 'Convert 12-hour time to 24-hour time, and vice-versa.', { term: 1 }),
  math(5, 'multiply-fractions', 'Multiply a fraction by a fraction', 'Multiply a fraction by a fraction.', { term: 1 }),
  science(5, 'solid-liquid-gas', 'Solid, liquid or gas', 'Identify objects at home and in the classroom as solid, liquid or gas.', { term: 1 }),
  science(5, 'water-cycle', 'The water cycle', 'Explain the role of the water cycle in the environment.', { term: 3 }),
  english(5, 'find-the-main-idea', 'Find the main idea', 'Identifying the main idea.', t1q1, 'EN5LR-I-1.9'),
  english(5, 'fact-or-opinion', 'Fact or opinion?', 'Distinguishing fact from opinion (statements of facts, opinions, and fact-based statements of opinion).', { term: 1 }),
  filipino(5, 'teksto-at-karanasan', 'Ang teksto at ang karanasan ko', 'Naiuugnay ang mga pangyayari sa teksto sa sariling karanasan.', { term: 1 }),
  epp(5, 'netiquette-sa-internet', 'Netiquette: mabuting asal sa internet', 'Natatalakay ang mga panuntunan ng netiquette sa paggamit ng internet.', { term: 1 }),

  math(6, 'equivalent-ratios', 'Equivalent ratios', 'Identify and write equivalent ratios.', { term: 1 }),
  math(6, 'tessellation', 'Shapes that tile', 'Explore whether or not a shape tessellates.', { term: 1 }),
  science(6, 'how-plants-reproduce', 'How plants reproduce', 'Describe the different ways that plants reproduce, such as pollination, seed production, and plant propagation.', { term: 1 }),
  science(6, 'reversible-changes', 'Changes you can and cannot undo', 'Explain why physical changes are reversible, and chemical changes are irreversible.', { term: 1 }),
  english(6, 'summarize-a-story', 'Summarize a story', 'Summarizing story events.', { term: 1 }),
  filipino(6, 'akda-at-tunay-na-buhay', 'Ang akda at ang tunay na buhay', 'Naiuugnay ang kaisipan ng akda sa tunay na pangyayari sa buhay.', { term: 1 }),
  tle(6, 'branches-of-fishery-arts', 'Fishery arts and its branches', 'Discuss fishery arts and its branches or fields.', { term: 1 }),
  tle(6, 'why-raise-fish', 'Why people raise fish', 'Discuss the importance and benefits in fish raising.', { term: 1 }),

  kuwento(1, 'munting-aklat-miso', 'Ang munting aklat ni Miso', 'Read a tiny book that uses only the letter sounds m, s, a, i and o.'),
  kuwento(2, 'si-pagong-at-si-matsing', 'Si Pagong at si Matsing', 'Read a folk tale aloud smoothly, stopping at punctuation marks and giving each character a voice.'),
  story(4, 'the-young-moth', 'The young moth and the lamp', 'Explain why characters do what they do, using clues from the story.'),

  values(1, 'talas-snack', "Tala's snack", 'Show generosity by willingly sharing what one has.', { term: 2, guideQuarter: 3 }),
  values(1, 'this-is-me', 'This is me!', 'Show self-confidence by using basic information about oneself in the right situations.', { term: 1 }),
  values(2, 'my-family-and-me', 'My family and me', 'Show that one values oneself by using basic information about one’s family in the right situations.', { term: 1 }),
  values(2, 'the-broken-pot', 'The broken pot', 'Show honesty by telling the truth in different situations.', { term: 2, guideQuarter: 2 }),
  values(3, 'things-i-love-to-do', 'Things I love to do', 'Show self-confidence by being eager to develop one’s interests and abilities.', { term: 1 }),
  values(3, 'the-new-neighbor', 'The new neighbor', 'Practice respect by treating others properly in different situations.', { term: 1 }),
  values(4, 'everyone-can-join', 'Everyone can join', 'Think of ways to promote the equality of each person despite differences.', { term: 2 }),
  values(5, 'how-are-you-lolo-isko', 'How are you, Lolo Isko?', 'Express different ways of caring for others.', { term: 2 }),
  values(6, 'when-someone-is-bullied', 'When someone is bullied', 'Identify the right ways to respond to bullying.', { term: 2 }),

  money(1, 'needs-and-wants', 'Things we need, things we want', 'Tell the difference between needs and wants.'),
  money(2, 'do-i-have-enough', 'Do I have enough?', 'Add coins and compare the total with a price.'),
  money(3, 'save-little-by-little', 'Save a little at a time', 'Work out how long it takes to save for something.'),
  money(4, 'choose-before-you-spend', 'Choose before you spend', 'Compare choices before spending, and explain the choice.'),
  money(5, 'make-a-simple-budget', 'Make a simple budget', 'Plan how to use a fixed amount of money, needs first.'),
  money(6, 'spot-a-scam', 'Spot a scam', 'Recognize warning signs of a scam and say what to do.'),
];

export function getPlannedLesson(id: string): PlannedLesson {
  const lesson = plannedLessons.find((l) => l.id === id);
  if (!lesson) throw new Error(`"${id}" is not in the lesson plan (src/curriculum/catalogue.ts)`);
  return lesson;
}

export function getSubject(id: string): Subject {
  const subject = subjects.find((s) => s.id === id);
  if (!subject) throw new Error(`Unknown subject "${id}"`);
  return subject;
}

export const subjectsFor = (levelId: string) =>
  subjects.filter((s) => plannedLessons.some((l) => l.level === levelId && l.subject === s.id));

/** The topic (src/curriculum/topics.ts) each lesson sits under. A lesson needs one before it is published. */
const lessonTopics: Record<string, string> = {
  'shapes-around-us': 'g1-math-shapes',
  'count-to-100': 'g1-math-numbers-100',
  'read-and-write-numbers': 'g1-math-numbers-100',
  'which-has-more': 'g1-math-numbers-100',
  'make-ten': 'g1-math-numbers-100',
  'count-by-2s-5s-10s': 'g1-math-numbers-100',
  'put-together': 'g1-math-adding',
  'take-away': 'g1-math-subtracting',
  'coins-and-bills': 'g1-math-money-time',
  'tell-the-time': 'g1-math-money-time',
  'mga-pantig': 'g1-reading-tunog',
  'mga-salitang-magkatugma': 'g1-reading-tunog',
  'unang-tunog': 'g1-reading-tunog',
  'basahin-ang-salita': 'g1-reading-letra',
  'bigkasin-ang-tugma': 'g1-reading-tunog',
  'ang-payong-ni-lena': 'g1-reading-pag-unawa',
  'paano-tumutubo-ang-munggo': 'g1-reading-pag-unawa',
  'how-long-is-the-leaf': 'g1-math-length',
  'our-week-of-weather': 'g1-math-pictographs',
  'how-tall-is-my-plant': 'g2-math-length',
  'from-egg-to-butterfly': 'g2-english-understanding',
  'words-for-finding-out': 'g2-english-words',
  'skip-counting': 'g2-math-numbers-1000',
  'ordinal-numbers': 'g2-math-numbers-1000',
  'draw-a-bar': 'g2-math-subtracting',
  'words-that-rhyme': 'g2-english-rhymes-sounds',
  'pantig-sa-salita': 'g2-filipino-tunog',
  'tunog-ng-alpabeto': 'g2-filipino-tunog',
  'area-with-tiles': 'g3-math-area',
  'numbers-to-10000': 'g3-math-numbers-10000',
  'what-living-things-need': 'g3-science-basic-needs',
  'hard-shiny-stretchy': 'g3-science-materials',
  'high-frequency-words': 'g3-english-words',
  'sight-words': 'g3-english-phonics',
  'madalas-gamiting-salita': 'g3-filipino-talasalitaan',
  'basahin-sa-isang-tingin': 'g3-filipino-salita-tunog',
  'kinds-of-angles': 'g4-math-angles',
  'quadrilaterals': 'g4-math-triangles-quadrilaterals',
  'literal-and-implied': 'g4-english-word-meanings',
  'parts-of-a-story': 'g4-english-stories',
  'roots-and-shoots': 'g4-science-body-plants',
  'scientists-and-inventions': 'g4-science-inventions',
  'akda-at-karanasan': 'g4-filipino-alamat-pabula',
  '24-hour-time': 'g5-math-time-zones',
  'multiply-fractions': 'g5-math-multiply-fractions',
  'solid-liquid-gas': 'g5-science-states-of-matter',
  'water-cycle': 'g5-science-water-cycle',
  'find-the-main-idea': 'g5-english-main-idea',
  'teksto-at-karanasan': 'g5-filipino-mito-epiko',
  'equivalent-ratios': 'g6-math-ratio',
  'tessellation': 'g6-math-tessellation',
  'how-plants-reproduce': 'g6-science-plant-reproduction',
  'reversible-changes': 'g6-science-matter-changes',
  'summarize-a-story': 'g6-english-stories',
  'akda-at-tunay-na-buhay': 'g6-filipino-maikling-kuwento',
  'munting-aklat-miso': 'g1-literature-munting-aklat',
  'si-pagong-at-si-matsing': 'g2-literature-kuwentong-bayan',
  'the-young-moth': 'g4-literature-rizal',
  'ang-karanasan-ko': 'g1-language-pakikipag-usap',
  'sumagot-at-magtanong': 'g1-language-pakikipag-usap',
  'magkakaiba-tayo': 'g1-makabansa-sarili',
  'ano-ang-komunidad': 'g2-makabansa-komunidad',
  'pagsunod-sunod-ng-pangyayari': 'g4-filipino-alamat-pabula',
  'ang-agrikultura-at-paghahalaman': 'g4-epp-paghahalaman',
  'fact-or-opinion': 'g5-english-fact-opinion',
  'netiquette-sa-internet': 'g5-epp-internet',
  'branches-of-fishery-arts': 'g6-tle-fish',
  'why-raise-fish': 'g6-tle-fish',
  'my-family-and-me': 'g2-gmrc-sarili',
  'things-i-love-to-do': 'g3-gmrc-tiwala',
  'talas-snack': 'g1-gmrc-pagbabahagi',
  'this-is-me': 'g1-gmrc-tiwala',
  'the-broken-pot': 'g2-gmrc-katapatan',
  'the-new-neighbor': 'g3-gmrc-paggalang',
  'everyone-can-join': 'g4-gmrc-paggalang',
  'how-are-you-lolo-isko': 'g5-gmrc-malasakit',
  'when-someone-is-bullied': 'g6-gmrc-lakas-ng-loob',
  'needs-and-wants': 'g1-money-needs-wants',
  'do-i-have-enough': 'g2-money-paying',
  'save-little-by-little': 'g3-money-saving',
  'choose-before-you-spend': 'g4-money-choices',
  'make-a-simple-budget': 'g5-money-budget',
  'spot-a-scam': 'g6-money-scams',
};

export const topicOf = (planId: string): string | undefined => lessonTopics[planId];

/**
 * Science inside other subjects, for Grades 1 and 2. DepEd starts Science as a subject in
 * Grade 3, so these lessons teach their own subject's competency through a science idea
 * that we chose. Never present the idea as DepEd's.
 */
export const scienceIdeas: Record<string, string> = {
  'how-long-is-the-leaf': 'Looking closely at plants and measuring them',
  'our-week-of-weather': 'Watching the weather and recording it',
  'paano-tumutubo-ang-munggo': 'What a plant needs to grow',
  'how-tall-is-my-plant': 'How a plant changes as it grows',
  'from-egg-to-butterfly': 'How a butterfly changes as it grows',
  'words-for-finding-out': 'Using our senses to observe',
};

/** The group a lesson's topic is in, for subjects that have groups. */
export const groupOf = (planId: string): string | undefined => topics.find((t) => t.id === topicOf(planId))?.group;

/** Where a lesson's aim comes from. Our own topics never claim DepEd's curriculum. */
export function basisOf({ level, subject, term, competency, ownTopic }: PlannedLesson): string {
  if (ownTopic) return "This is our own topic. It isn't matched to a DepEd competency.";
  const { name, officialName = name, translated } = getSubject(subject);
  const details = [term && `Term ${term}`, competency.code].filter(Boolean).map((d) => `, ${d}`).join('');
  return `Based on DepEd's MATATAG curriculum for ${getLevel(level).name} ${officialName}${details}.${translated ? ' DepEd writes this competency in Filipino. The English here is our translation.' : ''}`;
}
