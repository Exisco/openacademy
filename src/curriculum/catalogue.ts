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
    about: "Good manners and values, based on DepEd's Good Manners and Right Conduct (GMRC), and topics of our own on staying healthy and financial literacy.",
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
/**
 * Staying well before getting sick: habits, check-ups and protection. DepEd teaches Health with PE from
 * Grade 4, which we haven't mapped yet, so these are our own topics and claim no competency.
 */
const health = own('life-skills', 'en');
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
  reading(1, 'magsabi-ng-magkatugma', 'Magsabi ng mga salitang magkatugma', 'Say two or three words that rhyme.', { term: 1 }),
  reading(1, 'tunog-ng-mga-letra', 'Ang tunog ng mga letra', 'Produce the sound of the letters of the child’s first language.', { term: 1 }),
  reading(1, 'kilalanin-ang-mga-letra', 'Kilalanin ang mga letra', 'Identify the letters in the child’s first language.', { term: 1 }),
  reading(1, 'unang-tunog', 'Ang unang tunog', 'Identify initial sounds (vowels, consonants, and semi-vowels, if any).', t1q1, 'RL1PA-I-5'),
  reading(1, 'una-at-huling-tunog', 'Ang una at huling tunog', 'Isolate sounds (consonants and vowels) in a word (beginning and/or ending).', { term: 1 }),
  reading(1, 'palitan-ang-isang-tunog', 'Palitan ang isang tunog', 'Substitute individual sounds in simple words to make new words.', { term: 1 }),
  reading(1, 'mga-salita-sa-paligid-ko', 'Mga salita sa paligid ko', 'Use vocabulary referring to self, family, school, community, and environment.', { term: 1 }),
  reading(1, 'basahin-agad-at-unawain', 'Basahin agad at unawain', 'Read high-frequency words accurately for meaning.', { term: 1 }),
  reading(1, 'basahin-ang-salita', 'Basahin ang salita', 'Sound out words accurately.', t1q1, 'RL1PWS-I-5'),
  reading(1, 'ang-payong-ni-lena', 'Ang payong ni Lena', 'Comprehend stories.', t1q1, 'RL1CAT-I-1'),
  reading(1, 'paano-tumutubo-ang-munggo', 'Paano tumutubo ang munggo?', 'Comprehend informational text.', t1q1, 'RL1CAT-I-2'),
  reading(1, 'ngalan-o-paglalarawan', 'Ngalan o paglalarawan?', 'Identify words with different functions (naming and describing words).', { term: 1 }),
  language(1, 'ang-karanasan-ko', 'Ang karanasan ko', 'Talk about one’s personal experiences.', { term: 1 }),
  language(1, 'sumagot-at-magtanong', 'Sumagot at magtanong', 'Participate in classroom interactions using verbal and non-verbal responses.', { term: 1 }),
  language(1, 'humingi-ng-tulong', 'Humiling at humingi ng tulong', 'Interact purposely and participate in conversations and discussion: make requests, communicate needs, seek help, and take turns.', { term: 1 }),
  language(1, 'bumati-nang-magalang', 'Bumati nang magalang', 'Use common and socially acceptable expressions: greet, respond to greetings, take leave, and use familiar terms of address.', { term: 1 }),
  language(1, 'sabihin-ang-nasa-isip', 'Sabihin ang nasa isip', 'Share confidently thoughts, preferences, needs, feelings, and ideas with peers, teachers, and other adults.', { term: 1 }),
  language(1, 'ako-sa-guhit-at-simbolo', 'Ako sa guhit at simbolo', 'Express ideas about oneself using a variety of symbols (e.g., drawings, emojis, scribbles).', { term: 1 }),
  language(1, 'salita-para-sa-nakikita-ko', 'Mga salita para sa nakikita ko', 'Use words to represent ideas and events: naming words, action words, and describing words.', { term: 1 }),
  language(1, 'mga-salita-tungkol-sa-akin', 'Mga salita tungkol sa akin', 'Use high-frequency and content-specific words about oneself.', { term: 1 }),
  language(1, 'pag-ugnayin-ang-mga-ideya', 'Pag-ugnayin ang mga ideya', 'Use language to express connections between ideas: compare and contrast, cause and effect, and time words.', { term: 1 }),
  language(1, 'sabay-sabay-tayong-bumigkas', 'Sabay-sabay tayong bumigkas', 'Participate in and contribute to group oral language activities (e.g., singing, chanting, sabayang bigkas).', { term: 1 }),
  makabansa(1, 'magkakaiba-tayo', 'Magkakaiba tayo', 'Nailalarawan na ang bawat tao ay may iba’t ibang katangiang pisikal, pangangailangan, interes at kakayahan.', { term: 1 }),
  makabansa(1, 'karapatan-at-tungkulin', 'Ang karapatan at tungkulin ko', 'Naipaliliwanag ang karapatan at tungkulin ng bawat bata.', { term: 1 }),
  makabansa(1, 'mahalaga-ang-bawat-isa', 'Mahalaga ang bawat isa', 'Napahahalagahan ang indibidwalidad ng bawat tao.', { term: 1 }),
  makabansa(1, 'iba-iba-ang-pamilya', 'Iba-iba ang pamilya', 'Naipaliliwanag ang konsepto ng pamilya batay sa bumubuo nito tulad ng two-parent, solo parent, extended family, at iba pa.', { term: 2 }),

  math(2, 'skip-counting', 'Count in jumps', 'Count by 2s, 5s, 10s, 20s, 50s, and 100s (not beyond 1000).', { term: 1 }),
  math(2, 'ordinal-numbers', 'First to twentieth', 'Describe the position of objects using ordinal numbers up to 20th.', { term: 1 }),
  math(2, 'how-tall-is-my-plant', 'How tall is my plant?', 'Solve problems involving length and distance.', { term: 2 }),
  math(2, 'circles-halves-and-quarters', 'Circles, halves and quarters', 'Represent and describe circles, half circles and quarter circles.', { term: 1 }),
  math(2, 'draw-a-bar', 'Draw a bar to solve it', 'Solve problems (given orally or in pictures) involving subtraction where both numbers are less than 100, with and without regrouping.', { term: 2 }),
  english(2, 'words-that-rhyme', 'Words that rhyme', 'Recognize rhymes in chants, poems, and stories heard.', t1q1, 'EN2PA-I-1'),
  english(2, 'words-i-know-at-once', 'Words I know at once', 'Identify sight words for Grade 2.', { term: 1 }),
  english(2, 'from-egg-to-butterfly', 'From egg to butterfly', 'Note significant details in grade-level informational texts.', { term: 1 }),
  english(2, 'letter-names', 'The names of the letters', 'Identify alphabet letter names.', { term: 1 }),
  english(2, 'read-short-words', 'Read short words', 'Read words accurately and automatically according to word patterns (initial, final, medial): CVC words.', { term: 1 }),
  english(2, 'words-for-finding-out', 'Words for finding out', 'Use content-specific words: Science (basic terminologies).', { term: 3 }),
  filipino(2, 'pantig-sa-salita', 'Ilang pantig?', 'Natutukoy ang mga pantig sa salita (isa hanggang dalawang pantig).', t1q1),
  filipino(2, 'hanapin-ang-magkakatugma', 'Hanapin ang magkakatugma', 'Natutukoy ang mga salitang magkakatugma (isa hanggang dalawang pantig).', { term: 1 }),
  filipino(2, 'tunog-ng-alpabeto', 'Ang tunog ng mga titik', 'Natutukoy ang tunog ng Alpabetong Filipino.', { term: 1 }),
  filipino(2, 'patinig-at-katinig', 'Bigkasin ang patinig at katinig', 'Nabibigkas ang mga tunog ng patinig at katinig.', { term: 1 }),
  filipino(2, 'bigkasin-ang-mga-pantig', 'Bigkasin ang mga pantig', 'Nabibigkas ang mga pantig na bumubuo sa mga salita (P, PK, KP).', { term: 1 }),
  makabansa(2, 'ano-ang-komunidad', 'Ano ang komunidad?', 'Naipaliliwanag ang konsepto ng komunidad.', { term: 1 }),
  makabansa(2, 'ilarawan-ang-aking-komunidad', 'Ilarawan ang aking komunidad', 'Nailalarawan ang sariling komunidad batay sa lokasyon, lawak o sukat, at palatandaang heograpikal.', { term: 1 }),
  makabansa(2, 'mga-bumubuo-sa-komunidad', 'Ang mga bumubuo sa komunidad', 'Nakikilala ang mga bumubuo sa kinabibilangang komunidad.', { term: 1 }),

  math(3, 'area-with-tiles', 'Find the area with tiles', 'Illustrate and estimate the area of a square or rectangle using square tile units.', { term: 1 }),
  math(3, 'area-by-multiplying', 'A quick way to find area', 'Explore inductively the derivation of the formulas for the areas of a square and a rectangle using square tile units.', { term: 1 }),
  math(3, 'area-in-sq-cm-and-sq-m', 'Area in sq. cm and sq. m', 'Find the areas of squares and rectangles in sq. cm and sq. m.', { term: 1 }),
  math(3, 'numbers-to-10000', 'Numbers up to 10 000', 'Read and write numbers up to 10 000 in numerals and in words.', { term: 1 }),
  science(3, 'what-living-things-need', 'What living things need', 'Identify the basic needs of all living things, such as air, food, water, and shelter.', { term: 2 }),
  science(3, 'hard-shiny-stretchy', 'Hard, shiny or stretchy?', 'Describe the physical properties of solid materials, such as hard, shiny, or stretchable.', { term: 1 }),
  science(3, 'science-around-us', 'Science around us', 'Identify objects, activities, or natural events in the local environment that can be explained by science.', { term: 1 }),
  science(3, 'ask-try-and-change', 'Ask, try and change', 'Participate in guided science activities by asking questions and tinkering with materials.', { term: 1 }),
  english(3, 'high-frequency-words', 'Words you see often', 'Identify high-frequency words accurately.', t1q1, 'EN3VWK-I-1'),
  english(3, 'sight-words', 'Read it in one look', 'Identify sight words.', { term: 1 }),
  english(3, 'words-with-blends', 'Read words with blends', 'Read words accurately and automatically according to word patterns: CVCC words and CCVC words with clusters.', { term: 1 }),
  english(3, 'words-about-my-region', 'Words about my region', 'Use vocabulary referring to regional themes and content-specific topics.', { term: 1 }),
  filipino(3, 'basahin-sa-isang-tingin', 'Basahin sa isang tingin', 'Natutukoy ang sight words na kabilang sa Filipino.', { term: 1 }),
  filipino(3, 'madalas-gamiting-salita', 'Mga salitang madalas gamitin', 'Natutukoy nang wasto ang mga salitang madalas gamitin.', t1q1),
  filipino(3, 'ako-at-ang-aking-bansa', 'Ako at ang aking bansa', 'Nagagamit ang mga salitang high frequency tungkol sa sarili at bansa.', { term: 1 }),
  filipino(3, 'mga-salita-sa-gmrc-at-makabansa', 'Mga salita sa GMRC at Makabansa', 'Nagagamit ang mga salitang may tiyak na tuong pangnilalaman (GMRC at Makabansa).', { term: 1 }),
  makabansa(3, 'kasaysayan-ng-ating-pook', 'Ang kasaysayan ng ating pook', 'Natatalakay ang mahahalagang tao, lugar, at pangyayari na bahagi ng kasaysayan ng pook na kinabibilangan.', { term: 1 }),
  makabansa(3, 'mga-pagbabago-sa-komunidad', 'Mga pagbabago sa ating komunidad', 'Naipaliliwanag ang mga pagbabagong naganap sa kinabibilangang komunidad.', { term: 1 }),
  makabansa(3, 'pahalagahan-ang-ating-kasaysayan', 'Pahalagahan ang ating kasaysayan', 'Napahahalagahan ang kasaysayan at pagbabagong nagaganap sa kinabibilangang komunidad.', { term: 1 }),

  math(4, 'kinds-of-angles', 'Right, acute and obtuse angles', 'Illustrate different angles (right, acute, and obtuse) using models.', t1q1),
  math(4, 'measure-and-draw-angles', 'Measure and draw angles', 'Measure and draw angles using a protractor.', { term: 1 }),
  math(4, 'quadrilaterals', 'Shapes with four sides', 'Differentiate different quadrilaterals.', t1q1),
  math(4, 'draw-triangles-and-quadrilaterals', 'Draw triangles and four-sided shapes', 'Draw and state the properties of triangles and quadrilaterals.', { term: 1 }),
  science(4, 'roots-and-shoots', 'Roots and shoots', 'Observe the root and shoot system in plants and describe why they are important.', { term: 1 }),
  science(4, 'scientists-and-inventions', 'Scientists and their inventions', 'Use information from secondary sources to identify a famous Filipino and/or foreign scientist and their invention/s.', { term: 1 }),
  science(4, 'inventions-around-us', 'Inventions around us', 'Use information from the home or the local community to identify a science invention and explain its impact on their everyday life.', { term: 1 }),
  science(4, 'burn-rust-or-rot', 'Does it burn, rust or rot?', 'Describe the chemical properties of materials, such as they can be burnt, react with other materials, or are degradable or biodegradable.', { term: 1 }),
  english(4, 'literal-and-implied', 'What a word says and what it suggests', 'Use words with literal (denotative) and implied (connotative) meanings in sentences.', t1q1, 'EN4SW-I-1'),
  english(4, 'parts-of-a-story', 'The parts of a story', 'Noting important elements of a story (story grammar).', { term: 1 }),
  english(4, 'make-an-outline', 'Make an outline', 'Note important information through outlining (topic, main idea, supporting details).', { term: 1 }),
  english(4, 'friendly-words-for-friends', 'Friendly words for friends', 'Use tone and mood appropriately for one’s purpose, context, and target audience: informal.', { term: 1 }),
  english(4, 'who-is-telling-the-story', 'Who is telling the story?', 'Identifying author’s/speaker’s point of view: first person, second person, and third person (omniscient).', { term: 2 }),
  filipino(4, 'akda-at-karanasan', 'Ang kuwento at ang karanasan ko', 'Naiuugnay ang kaisipan ng akda sa sariling karanasan.', t1q1),
  filipino(4, 'pagsunod-sunod-ng-pangyayari', 'Pagsunod-sunurin ang mga pangyayari', 'Napagsusunod-sunod ang mga pangyayaring hindi bababa sa anim.', { term: 1 }),
  filipino(4, 'tunog-na-naging-salita', 'Tunog na naging salita', 'Natutukoy ang tayutay (onomatopeya) sa pagbibigay-kahulugan ng pahayag sa binasa o napakinggang teksto.', { term: 1 }),
  filipino(4, 'paksa-at-mga-detalye', 'Ang paksa at mga detalye', 'Nauunawaan ang tekstong impormatibo (pag-iisa-isa-paglalarawan).', { term: 1 }),
  epp(4, 'ang-agrikultura-at-paghahalaman', 'Ang agrikultura at ang mga sangay ng paghahalaman', 'Natatalakay ang kahulugan ng agrikultura at mga sangay nito sa paghahalaman.', { term: 1 }),
  epp(4, 'paano-magtanim', 'Mga pamamaraan ng pagtatanim', 'Natatalakay ang mga pamamaraan ng pagtatanim ng halaman.', { term: 1 }),
  epp(4, 'magtanim-kahit-walang-bakuran', 'Magtanim kahit walang bakuran', 'Nakikilala ang iba’t ibang alternatibong paraan ng paghahalaman.', { term: 1 }),
  epp(4, 'kabutihang-dulot-ng-paghahalaman', 'Ang kabutihang dulot ng paghahalaman', 'Natatalakay ang mga kahalagahan at kabutihang dulot ng paghahalaman sa tao, hayop, at kalikasan o kapaligiran.', { term: 1 }),
  epp(4, 'mga-batas-at-tulong-sa-paghahalaman', 'Mga batas at tulong sa paghahalaman', 'Natatalakay ang mga batas, lokal na ordinansa, ahensya ng gobyerno at mga NGO, at serbisyong kanilang naibibigay ukol sa paghahalaman.', { term: 1 }),

  math(5, '12-and-24-hour-clocks', 'Two ways to count the hours', 'Describe a 12- and 24-hour clock system.', { term: 1 }),
  math(5, '24-hour-time', '12-hour and 24-hour time', 'Convert 12-hour time to 24-hour time, and vice-versa.', { term: 1 }),
  math(5, 'multiply-fractions', 'Multiply a fraction by a fraction', 'Multiply a fraction by a fraction.', { term: 1 }),
  math(5, 'solve-time-problems', 'Solve problems about time', 'Solve problems involving 12- and 24-hour time.', { term: 1 }),
  science(5, 'solid-liquid-gas', 'Solid, liquid or gas', 'Identify objects at home and in the classroom as solid, liquid or gas.', { term: 1 }),
  science(5, 'water-cycle', 'The water cycle', 'Explain the role of the water cycle in the environment.', { term: 3 }),
  english(5, 'find-the-main-idea', 'Find the main idea', 'Identifying the main idea.', t1q1, 'EN5LR-I-1.9'),
  english(5, 'fact-or-opinion', 'Fact or opinion?', 'Distinguishing fact from opinion (statements of facts, opinions, and fact-based statements of opinion).', { term: 1 }),
  science(5, 'what-is-matter', 'What is matter?', 'Describe matter as anything that has mass and takes up space.', { term: 1 }),
  science(5, 'three-states-of-matter', 'Three states of matter', 'Identify that matter has (exists in) three states called solids, liquids, and gases.', { term: 1 }),
  english(5, 'verb-forming-suffixes', 'Turn words into verbs', 'Use words with literal and implied meanings in sentences, using structural analysis: verb-forming suffixes.', { term: 1 }),
  english(5, 'formal-words-for-the-right-reader', 'Formal words for the right reader', 'Use tone and mood appropriately for one’s purpose, context, and target audience: formal.', { term: 1 }),
  filipino(5, 'teksto-at-karanasan', 'Ang teksto at ang karanasan ko', 'Naiuugnay ang mga pangyayari sa teksto sa sariling karanasan.', { term: 1 }),
  filipino(5, 'realidad-o-pantasya', 'Realidad o pantasya?', 'Nakikilala ang realidad at pantasya.', { term: 1 }),
  filipino(5, 'pagwawangis-at-pagsasatao', 'Pagwawangis at pagsasatao', 'Natutukoy ang tayutay (pagwawangis o metapora at pagsasatao o personipikasyon) sa pagbibigay-kahulugan ng pahayag sa binasa o napakinggang teksto.', { term: 1 }),
  filipino(5, 'sundin-ang-mga-hakbang', 'Sundin ang mga hakbang', 'Nauunawaan ang tekstong impormatibo (pagsunod-sunod sa panuto, hakbang at proseso).', { term: 1 }),
  epp(5, 'netiquette-sa-internet', 'Netiquette: mabuting asal sa internet', 'Natatalakay ang mga panuntunan ng netiquette sa paggamit ng internet.', { term: 1 }),
  epp(5, 'kilalanin-ang-web-browser', 'Kilalanin ang web browser', 'Nakikilala ang mga uri ng web browser at mga bahagi nito.', { term: 1 }),
  epp(5, 'ligtas-na-paggamit-ng-search-engine', 'Ligtas na paggamit ng search engine', 'Nagagamit ang search engine sa ligtas at responsableng pamamaraan.', { term: 1 }),
  epp(5, 'magpadala-ng-email-nang-ligtas', 'Magpadala ng email nang ligtas', 'Nakapagpapadala ng mensahe gamit ang e-mail sa ligtas at responsableng pamamaraan.', { term: 1 }),
  epp(5, 'gumawa-ng-dokumentong-may-larawan', 'Gumawa ng dokumentong may larawan', 'Nakagagawa ng word document na may images, shapes, smartarts, tables at page background.', { term: 2 }),

  math(6, 'equivalent-ratios', 'Equivalent ratios', 'Identify and write equivalent ratios.', { term: 1 }),
  math(6, 'tessellation', 'Shapes that tile', 'Explore whether or not a shape tessellates.', { term: 1 }),
  math(6, 'cover-a-surface-with-shapes', 'Cover a surface with shapes', 'Tessellate a surface using different shapes, including triangles, squares, and rectangles.', { term: 1 }),
  math(6, 'slide-flip-turn', 'Slide, flip and turn', 'Draw resulting images of shapes that undergo translation, reflection, rotation.', { term: 1 }),
  science(6, 'how-plants-reproduce', 'How plants reproduce', 'Describe the different ways that plants reproduce, such as pollination, seed production, and plant propagation.', { term: 1 }),
  science(6, 'reversible-changes', 'Changes you can and cannot undo', 'Explain why physical changes are reversible, and chemical changes are irreversible.', { term: 1 }),
  science(6, 'changes-of-state', 'Melt, freeze, evaporate, condense', 'Describe changes of state as melting, evaporation, freezing and condensation using diagrams and flowcharts.', { term: 1 }),
  english(6, 'summarize-a-story', 'Summarize a story', 'Summarizing story events.', { term: 1 }),
  english(6, 'why-did-the-author-write-it', 'Why did the author write it?', 'Identifying author’s purpose (entertain; inform, explain, describe; persuade).', { term: 1 }),
  english(6, 'clues-in-punctuation-and-almanacs', 'Clues in punctuation and almanacs', 'Use words with literal and implied meanings in sentences, using context clues (punctuation) and general references (almanac).', { term: 1 }),
  filipino(6, 'akda-at-tunay-na-buhay', 'Ang akda at ang tunay na buhay', 'Naiuugnay ang kaisipan ng akda sa tunay na pangyayari sa buhay.', { term: 1 }),
  filipino(6, 'ilarawan-ang-tagpuan', 'Ilarawan ang tagpuan', 'Nailalarawan ang tagpuan.', { term: 1 }),
  filipino(6, 'mga-kasabihang-pilipino', 'Ang aral ng mga kasabihan', 'Nasusuri ang kahulugan ng mga kasabihang Pilipino.', { term: 1 }),
  tle(6, 'branches-of-fishery-arts', 'Fishery arts and its branches', 'Discuss fishery arts and its branches or fields.', { term: 1 }),
  tle(6, 'why-raise-fish', 'Why people raise fish', 'Discuss the importance and benefits in fish raising.', { term: 1 }),
  tle(6, 'who-helps-fish-raisers', 'Who helps fish raisers?', 'Identify the government agencies and non-government organizations that support fish raising and fisheries.', { term: 1 }),
  tle(6, 'what-makes-a-fish-raiser-succeed', 'What makes a fish raiser succeed?', 'Discuss the successful fish raisers in the community and their characteristics.', { term: 1 }),
  tle(6, 'a-good-home-for-fish', 'A good home for fish', 'Discuss the requirements for natural fish raising.', { term: 1 }),
  tle(6, 'parts-of-a-fish', 'The parts of a fish', 'Discuss the anatomy of fish.', { term: 1 }),
  tle(6, 'keep-fish-healthy', 'Keep fish healthy', 'Discuss fish diseases: their causes, signs and symptoms, prevention, and control measures.', { term: 1 }),
  tle(6, 'raise-fish-step-by-step', 'Raise fish step by step', 'Perform the procedure for natural fish raising with safety precautions.', { term: 1 }),
  tle(6, 'harvest-fish-safely', 'Harvest fish safely', 'Perform harvesting fishes with safety precautions.', { term: 1 }),
  tle(6, 'sell-fish-safely', 'Sell fish safely', 'Perform selling of fishes with safety precautions.', { term: 1 }),

  // Reading and Literature: the whole plan, 10 lessons a grade, in teaching order.
  kuwento(1, 'munting-aklat-miso', 'Ang munting aklat ni Miso', 'Read a tiny book that uses only the letter sounds m, s, a, i and o.'),
  kuwento(1, 'ang-bibe-ni-abe', 'Ang bibe ni Abe', 'Read a tiny book that adds the letter sounds b and e to m, s, a, i and o.'),
  kuwento(1, 'ang-tuta-ni-tito', 'Ang tuta ni Tito', 'Read a tiny book that adds the letter sounds t and u to the ones learned so far.'),
  kuwento(1, 'ang-kubo-ni-lola', 'Ang kubo ni Lola', 'Read a tiny book that adds the letter sounds k and l to the ones learned so far.'),
  kuwento(1, 'ang-gulay-ni-nanay', 'Ang gulay ni Nanay', 'Read a tiny book that adds the letter sounds n, g and y to the ones learned so far.'),
  kuwento(1, 'ang-pusa-sa-bangka', 'Ang pusa sa bangka', 'Read a tiny book that adds the letter sounds p and ng to the ones learned so far.'),
  kuwento(1, 'kabisado-ko-ang-tugma', 'Kabisado ko ang tugma', 'Say a new short rhyme by heart, with its beat and its rhyming words.'),
  story(1, 'the-lion-and-the-mouse', 'The lion and the mouse', 'Listen to a fable by Aesop in English, and show what happened with pictures and actions.'),
  story(1, 'twinkle-twinkle-little-star', 'Twinkle, twinkle, little star', 'Listen to a nursery rhyme by Jane Taylor, and join in with its words and actions.'),
  story(1, 'the-ant-and-the-dove', 'The ant and the dove', 'Listen to a fable by Aesop in English, and tell how the two friends helped each other.'),
  story(2, 'sam-and-the-cat', 'Sam and the cat', 'Read a tiny English book of words with the short a sound.'),
  story(2, 'the-red-hen', 'The red hen', 'Read a tiny English book that adds words with the short e sound.'),
  story(2, 'the-big-pig', 'The big pig', 'Read a tiny English book that adds words with the short i sound.'),
  story(2, 'the-bus-in-the-mud', 'The bus in the mud', 'Read a tiny English book that adds words with the short o and short u sounds, and hear how they differ.'),
  story(2, 'vic-and-the-fish', 'Vic and the fish', 'Read a tiny English book with the sounds f, v, sh and th, which many Filipino words do not have.'),
  kuwento(2, 'si-pagong-at-si-matsing', 'Si Pagong at si Matsing', 'Read a folk tale aloud smoothly, stopping at punctuation marks and giving each character a voice.'),
  kuwento(2, 'ang-langgam-at-ang-tipaklong', 'Ang langgam at ang tipaklong', 'Read a fable aloud in phrases, not word by word.'),
  kuwento(2, 'ang-tagak-at-ang-kalabaw', 'Ang tagak at ang kalabaw', 'Read a new animal story aloud, and change the voice for questions and strong feelings.'),
  kuwento(2, 'bakit-magkaaway-ang-aso-at-pusa', 'Bakit magkaaway ang aso at ang pusa', 'Read a tale aloud with a partner, each taking the part of a character.'),
  kuwento(2, 'si-juan-at-ang-mga-alimango', 'Si Juan at ang mga alimango', 'Read a funny folk tale about Juan Tamad aloud, and pause so that listeners enjoy the joke.'),
  kuwento(3, 'ang-alamat-ng-pinya', 'Ang alamat ng pinya', 'Read a legend aloud with feeling, and retell it in order.'),
  kuwento(3, 'ang-alamat-ng-makahiya', 'Ang alamat ng makahiya', 'Read a legend aloud with feeling, and tell what it explains about the plant.'),
  kuwento(3, 'si-juan-at-ang-bayabas', 'Si Juan at ang bayabas', 'Read a folk tale about Juan Tamad aloud, and retell it in your own words.'),
  kuwento(3, 'ang-unggoy-at-ang-buwaya', 'Ang unggoy at ang buwaya', 'Read a fable aloud with a voice for each animal, and tell how the monkey got away.'),
  kuwento(3, 'tula-ng-tag-ulan', 'Tula ng tag-ulan', 'Learn a new poem about the rainy season by heart, and say it with feeling.'),
  story(3, 'the-kite-on-the-roof', 'The kite on the roof', 'Read a short English story aloud smoothly, and retell its beginning, middle and end.'),
  story(3, 'the-quiet-jeepney', 'The quiet jeepney', 'Read a short, funny English story aloud, and use your voice to show how people feel.'),
  story(3, 'market-morning', 'Market morning', 'Read a new English poem aloud with its beat, and say what you see, hear and smell in it.'),
  story(3, 'the-wind-and-the-sun', 'The wind and the sun', 'Read a fable by Aesop aloud, and retell it in your own words.'),
  story(3, 'the-swing', 'The swing', 'Learn a poem by Robert Louis Stevenson by heart, and say it with the movement of a swing.'),
  kuwento(4, 'si-malakas-at-si-maganda', 'Si Malakas at si Maganda', 'Explain what a myth tries to tell about how people began.'),
  kuwento(4, 'si-mariang-makiling', 'Si Mariang Makiling', 'Explain why the characters in a legend from Laguna act as they do, using clues.'),
  kuwento(4, 'ang-alamat-ng-bulkang-mayon', 'Ang alamat ng Bulkang Mayon', 'Explain why the characters in a legend from Bicol act as they do, using clues.'),
  kuwento(4, 'ang-alamat-ng-chocolate-hills', 'Ang alamat ng Chocolate Hills', 'Compare what a legend from Bohol says with what science says about the hills.'),
  kuwento(4, 'si-bernardo-carpio', 'Si Bernardo Carpio', 'Explain what a legendary hero is like, using what he says and does.'),
  kuwento(4, 'mga-kuwento-sa-liwanag-ng-buwan', 'Mga kuwento sa liwanag ng buwan', 'Tell how the young José Rizal felt, using clues from his memory of evening stories.'),
  story(4, 'the-young-moth', 'The young moth and the lamp', 'Explain why characters do what they do, using clues from the story.'),
  story(4, 'jose-goes-to-school-in-binan', 'José goes to school in Biñan', 'Explain how José Rizal felt when he left home to study, using clues from his memory of it.'),
  story(4, 'alice-down-the-rabbit-hole', 'Alice down the rabbit hole', 'Explain why Alice follows the White Rabbit, using clues from a scene by Lewis Carroll.'),
  story(4, 'alice-at-the-tea-party', 'Alice at the tea party', 'Explain what makes a scene by Lewis Carroll funny, and how Alice feels about it.'),
  kuwento(5, 'lam-ang-1-ang-kanyang-paglaki', 'Biag ni Lam-ang 1: Ang kaniyang paglaki', 'Follow the first part of an Ilocano epic, and describe its hero.'),
  kuwento(5, 'lam-ang-2-ang-panliligaw', 'Biag ni Lam-ang 2: Ang panliligaw kay Ines', 'Follow the second part of an Ilocano epic, and explain what the characters want.'),
  kuwento(5, 'lam-ang-3-ang-pagbabalik', 'Biag ni Lam-ang 3: Ang pagbabalik', 'Follow the last part of an Ilocano epic, and tell how its hero changed.'),
  kuwento(5, 'ibong-adarna-1-ang-paghahanap', 'Ibong Adarna 1: Ang paghahanap', 'Compare three brothers in the first part of a long tale in verse.'),
  kuwento(5, 'ibong-adarna-2-ang-pag-uwi', 'Ibong Adarna 2: Ang pag-uwi', 'Compare how three brothers choose in the next part of a long tale in verse.'),
  kuwento(5, 'isang-kuwento-ni-lola-basyang', 'Isang kuwento ni Lola Basyang', 'Follow a story by Severino Reyes, and explain how one event leads to the next.'),
  kuwento(5, 'ang-pamana', 'Ang pamana', 'Read a poem by José Corazón de Jesús, and explain what the speaker values most.'),
  story(5, 'rizal-tells-the-turtle-story', 'Rizal tells the turtle story', 'Compare the turtle and the monkey in the English version that José Rizal published in 1889.'),
  story(5, 'the-happy-prince-1', 'The Happy Prince 1: The swallow stays', 'Follow the first part of a story by Oscar Wilde, and compare the prince and the swallow.'),
  story(5, 'the-happy-prince-2', 'The Happy Prince 2: The two best things', 'Follow the last part of a story by Oscar Wilde, and explain what it says is precious.'),
  kuwento(6, 'noli-ang-pag-uwi-ni-ibarra', 'Noli Me Tangere: Ang pag-uwi ni Ibarra', 'See a dinner scene by José Rizal from more than one side, and connect it to its time.'),
  kuwento(6, 'noli-si-sisa-at-ang-mga-anak', 'Noli Me Tangere: Si Sisa at ang kaniyang mga anak', 'Explain what Sisa and her sons face in scenes by José Rizal, and connect it to their time.'),
  kuwento(6, 'noli-ang-guro-ng-bayan', 'Noli Me Tangere: Ang guro ng bayan', 'See schooling through the eyes of a town teacher in a scene by José Rizal, and compare it with today.'),
  kuwento(6, 'fili-sa-bapor-tabo', 'El Filibusterismo: Sa Bapor Tabo', 'Explain what the upper and lower decks of a ship say about society in a scene by José Rizal.'),
  kuwento(6, 'fili-ang-klase-sa-pisika', 'El Filibusterismo: Ang klase sa pisika', 'See a classroom scene by José Rizal from the side of the student and of the teacher.'),
  kuwento(6, 'florante-sa-gubat', 'Florante at Laura: Sa gitna ng gubat', 'Read verses by Francisco Balagtas aloud, and explain how Florante feels.'),
  kuwento(6, 'florante-at-si-aladin', 'Florante at Laura: Ang tulong ni Aladin', 'Read verses by Francisco Balagtas, and explain why an enemy chooses to help.'),
  story(6, 'rizal-writes-to-the-women-of-malolos', 'Rizal writes to the women of Malolos', 'Explain why young women asked for a school, and connect a letter by José Rizal to its time.'),
  story(6, 'the-tempest-1', 'The Tempest 1: The storm', 'Follow the start of a play by Shakespeare, and see the storm from more than one side.'),
  story(6, 'the-tempest-2', 'The Tempest 2: Prospero forgives', 'Explain why Prospero forgives, using a few of the lines that Shakespeare wrote.'),

  values(1, 'talas-snack', "Tala's snack", 'Show generosity by willingly sharing what one has.', { term: 2, guideQuarter: 3 }),
  values(1, 'this-is-me', 'This is me!', 'Show self-confidence by using basic information about oneself in the right situations.', { term: 1 }),
  values(1, 'making-a-new-friend', 'Making a new friend', 'Show sincerity by building good relationships with others, using the right ways to make friends.', { term: 1 }),
  values(2, 'my-family-and-me', 'My family and me', 'Show that one values oneself by using basic information about one’s family in the right situations.', { term: 1 }),
  values(2, 'my-family-keeps-me-well', 'My family keeps me well', 'Practice valuing oneself by following health and safety habits, with the guidance of one’s family.', { term: 1 }),
  values(2, 'the-broken-pot', 'The broken pot', 'Show honesty by telling the truth in different situations.', { term: 2, guideQuarter: 2 }),
  values(3, 'things-i-love-to-do', 'Things I love to do', 'Show self-confidence by being eager to develop one’s interests and abilities.', { term: 1 }),
  values(3, 'my-family-saves-together', 'My family saves together', 'Practice compassion through the right use of money and things, by strengthening the habits of saving and thrift together with one’s family.', { term: 1 }),
  values(3, 'the-new-neighbor', 'The new neighbor', 'Practice respect by treating others properly in different situations.', { term: 1 }),
  values(4, 'i-can-think-and-care', 'I can think and care', 'Show that one values oneself by using the abilities that other creatures do not have, such as making decisions and understanding how others feel.', { term: 1 }),
  values(4, 'tell-my-family-how-i-feel', 'Tell my family how I feel', 'Practice honesty by properly telling one’s true feelings to the family, and by doing one’s part for a happy and strong family.', { term: 1 }),
  values(4, 'everyone-can-join', 'Everyone can join', 'Think of ways to promote the equality of each person despite differences.', { term: 2 }),
  values(5, 'i-take-care-of-my-life', 'I take care of my life', 'Practice respect for life by taking care of and improving one’s own life.', { term: 1 }),
  values(5, 'my-changing-self', 'My changing self', 'Practice valuing oneself through the changes of growing up, by asking and following parents, elders, guardians or trusted people.', { term: 1 }),
  values(5, 'how-are-you-lolo-isko', 'How are you, Lolo Isko?', 'Express different ways of caring for others.', { term: 2 }),
  values(6, 'share-what-you-can-do', 'Share what you can do', 'Show that one values oneself by sharing one’s talents and building good habits.', { term: 1 }),
  values(6, 'when-someone-is-bullied', 'When someone is bullied', 'Identify the right ways to respond to bullying.', { term: 2 }),

  money(1, 'needs-and-wants', 'Things we need, things we want', 'Tell the difference between needs and wants.'),
  money(2, 'do-i-have-enough', 'Do I have enough?', 'Add coins and compare the total with a price.'),
  money(3, 'save-little-by-little', 'Save a little at a time', 'Work out how long it takes to save for something.'),
  money(4, 'choose-before-you-spend', 'Choose before you spend', 'Compare choices before spending, and explain the choice.'),
  money(5, 'make-a-simple-budget', 'Make a simple budget', 'Plan how to use a fixed amount of money, needs first.'),
  money(6, 'spot-a-scam', 'Spot a scam', 'Recognize warning signs of a scam and say what to do.'),

  health(1, 'strong-teeth', 'Strong teeth', 'Say how to keep teeth strong, and why we care for them before they hurt.'),
  health(2, 'a-check-up-when-i-am-well', 'A check-up when I am well', 'Say what happens at a check-up, and why we have one even when we feel well.'),
  health(3, 'stop-the-dengue-mosquito', 'Stop the dengue mosquito', 'Stop mosquitoes from growing near home, and say what to do when someone has a fever.'),
  health(4, 'a-plate-that-keeps-me-well', 'A plate that keeps me well', 'Plan a balanced plate, and explain how it helps the body stay well.'),
  health(5, 'how-vaccines-protect-us', 'How vaccines protect us', 'Explain how a vaccine gets the body ready for a disease, and how it protects other people too.'),
  health(6, 'stop-germs-on-their-way', 'Stop germs on their way', 'Explain how common diseases spread, and choose actions that stop them.'),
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
  'ang-bibe-ni-abe': 'g1-literature-munting-aklat',
  'ang-tuta-ni-tito': 'g1-literature-munting-aklat',
  'ang-kubo-ni-lola': 'g1-literature-munting-aklat',
  'ang-gulay-ni-nanay': 'g1-literature-munting-aklat',
  'ang-pusa-sa-bangka': 'g1-literature-munting-aklat',
  'kabisado-ko-ang-tugma': 'g1-literature-tugma',
  'the-lion-and-the-mouse': 'g1-literature-listen',
  'twinkle-twinkle-little-star': 'g1-literature-listen',
  'the-ant-and-the-dove': 'g1-literature-listen',
  'sam-and-the-cat': 'g2-literature-tiny-books',
  'the-red-hen': 'g2-literature-tiny-books',
  'the-big-pig': 'g2-literature-tiny-books',
  'the-bus-in-the-mud': 'g2-literature-tiny-books',
  'vic-and-the-fish': 'g2-literature-tiny-books',
  'ang-langgam-at-ang-tipaklong': 'g2-literature-kuwentong-bayan',
  'ang-tagak-at-ang-kalabaw': 'g2-literature-kuwentong-bayan',
  'bakit-magkaaway-ang-aso-at-pusa': 'g2-literature-kuwentong-bayan',
  'si-juan-at-ang-mga-alimango': 'g2-literature-kuwentong-bayan',
  'ang-alamat-ng-pinya': 'g3-literature-alamat-pabula',
  'ang-alamat-ng-makahiya': 'g3-literature-alamat-pabula',
  'si-juan-at-ang-bayabas': 'g3-literature-alamat-pabula',
  'ang-unggoy-at-ang-buwaya': 'g3-literature-alamat-pabula',
  'tula-ng-tag-ulan': 'g3-literature-tula',
  'the-kite-on-the-roof': 'g3-literature-english-stories',
  'the-quiet-jeepney': 'g3-literature-english-stories',
  'market-morning': 'g3-literature-english-stories',
  'the-wind-and-the-sun': 'g3-literature-classics',
  'the-swing': 'g3-literature-classics',
  'si-malakas-at-si-maganda': 'g4-literature-mito-alamat',
  'si-mariang-makiling': 'g4-literature-mito-alamat',
  'ang-alamat-ng-bulkang-mayon': 'g4-literature-mito-alamat',
  'ang-alamat-ng-chocolate-hills': 'g4-literature-mito-alamat',
  'si-bernardo-carpio': 'g4-literature-mito-alamat',
  'mga-kuwento-sa-liwanag-ng-buwan': 'g4-literature-rizal',
  'jose-goes-to-school-in-binan': 'g4-literature-rizal',
  'alice-down-the-rabbit-hole': 'g4-literature-classics',
  'alice-at-the-tea-party': 'g4-literature-classics',
  'lam-ang-1-ang-kanyang-paglaki': 'g5-literature-epiko',
  'lam-ang-2-ang-panliligaw': 'g5-literature-epiko',
  'lam-ang-3-ang-pagbabalik': 'g5-literature-epiko',
  'ibong-adarna-1-ang-paghahanap': 'g5-literature-epiko',
  'ibong-adarna-2-ang-pag-uwi': 'g5-literature-epiko',
  'isang-kuwento-ni-lola-basyang': 'g5-literature-kuwento-tula',
  'ang-pamana': 'g5-literature-kuwento-tula',
  'rizal-tells-the-turtle-story': 'g5-literature-english',
  'the-happy-prince-1': 'g5-literature-english',
  'the-happy-prince-2': 'g5-literature-english',
  'noli-ang-pag-uwi-ni-ibarra': 'g6-literature-noli-fili',
  'noli-si-sisa-at-ang-mga-anak': 'g6-literature-noli-fili',
  'noli-ang-guro-ng-bayan': 'g6-literature-noli-fili',
  'fili-sa-bapor-tabo': 'g6-literature-noli-fili',
  'fili-ang-klase-sa-pisika': 'g6-literature-noli-fili',
  'florante-sa-gubat': 'g6-literature-florante',
  'florante-at-si-aladin': 'g6-literature-florante',
  'rizal-writes-to-the-women-of-malolos': 'g6-literature-english',
  'the-tempest-1': 'g6-literature-english',
  'the-tempest-2': 'g6-literature-english',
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
  'magsabi-ng-magkatugma': 'g1-reading-tunog',
  'humingi-ng-tulong': 'g1-language-pakikipag-usap',
  'words-i-know-at-once': 'g2-english-phonics',
  'kasaysayan-ng-ating-pook': 'g3-makabansa-kasaysayan',
  'paano-magtanim': 'g4-epp-paghahalaman',
  'realidad-o-pantasya': 'g5-filipino-mito-epiko',
  'why-did-the-author-write-it': 'g6-english-purpose',
  'who-helps-fish-raisers': 'g6-tle-fish',
  'i-can-think-and-care': 'g4-gmrc-sarili',
  'tunog-ng-mga-letra': 'g1-reading-letra',
  'bumati-nang-magalang': 'g1-language-pakikipag-usap',
  'karapatan-at-tungkulin': 'g1-makabansa-sarili',
  'patinig-at-katinig': 'g2-filipino-salita-tunog',
  'area-by-multiplying': 'g3-math-area',
  'science-around-us': 'g3-science-daily-life',
  'words-with-blends': 'g3-english-phonics',
  'kilalanin-ang-web-browser': 'g5-epp-internet',
  'ilarawan-ang-tagpuan': 'g6-filipino-maikling-kuwento',
  'what-makes-a-fish-raiser-succeed': 'g6-tle-fish',
  'i-take-care-of-my-life': 'g5-gmrc-buhay',
  'sabihin-ang-nasa-isip': 'g1-language-pakikipag-usap',
  'kilalanin-ang-mga-letra': 'g1-reading-letra',
  'ilarawan-ang-aking-komunidad': 'g2-makabansa-komunidad',
  'ako-at-ang-aking-bansa': 'g3-filipino-talasalitaan',
  'inventions-around-us': 'g4-science-inventions',
  'make-an-outline': 'g4-english-information',
  'tunog-na-naging-salita': 'g4-filipino-tayutay',
  'magtanim-kahit-walang-bakuran': 'g4-epp-paghahalaman',
  'a-good-home-for-fish': 'g6-tle-fish',
  'share-what-you-can-do': 'g6-gmrc-sipag',
  'una-at-huling-tunog': 'g1-reading-letra',
  'ako-sa-guhit-at-simbolo': 'g1-language-ideya',
  'letter-names': 'g2-english-phonics',
  'mga-pagbabago-sa-komunidad': 'g3-makabansa-kasaysayan',
  '12-and-24-hour-clocks': 'g5-math-time-zones',
  'what-is-matter': 'g5-science-states-of-matter',
  'verb-forming-suffixes': 'g5-english-grammar',
  'pagwawangis-at-pagsasatao': 'g5-filipino-tayutay',
  'ligtas-na-paggamit-ng-search-engine': 'g5-epp-internet',
  'parts-of-a-fish': 'g6-tle-fish',
  'making-a-new-friend': 'g1-gmrc-paggalang',
  'measure-and-draw-angles': 'g4-math-angles',
  'palitan-ang-isang-tunog': 'g1-reading-letra',
  'salita-para-sa-nakikita-ko': 'g1-language-ideya',
  'mahalaga-ang-bawat-isa': 'g1-makabansa-sarili',
  'hanapin-ang-magkakatugma': 'g2-filipino-tunog',
  'kabutihang-dulot-ng-paghahalaman': 'g4-epp-paghahalaman',
  'changes-of-state': 'g6-science-matter-changes',
  'clues-in-punctuation-and-almanacs': 'g6-english-grammar',
  'mga-kasabihang-pilipino': 'g6-filipino-denotasyon',
  'keep-fish-healthy': 'g6-tle-fish',
  'my-family-keeps-me-well': 'g2-gmrc-sarili',
  'cover-a-surface-with-shapes': 'g6-math-tessellation',
  'area-in-sq-cm-and-sq-m': 'g3-math-area',
  'mga-salita-sa-paligid-ko': 'g1-reading-salita',
  'read-short-words': 'g2-english-phonics',
  'ask-try-and-change': 'g3-science-daily-life',
  'words-about-my-region': 'g3-english-words',
  'mga-salita-tungkol-sa-akin': 'g1-language-ideya',
  'mga-salita-sa-gmrc-at-makabansa': 'g3-filipino-talasalitaan',
  'mga-bumubuo-sa-komunidad': 'g2-makabansa-komunidad',
  'magpadala-ng-email-nang-ligtas': 'g5-epp-internet',
  'raise-fish-step-by-step': 'g6-tle-fish',
  'my-family-saves-together': 'g3-gmrc-malasakit',
  'draw-triangles-and-quadrilaterals': 'g4-math-triangles-quadrilaterals',
  'solve-time-problems': 'g5-math-time-zones',
  'ngalan-o-paglalarawan': 'g1-reading-salita',
  'bigkasin-ang-mga-pantig': 'g2-filipino-salita-tunog',
  'pag-ugnayin-ang-mga-ideya': 'g1-language-ideya',
  'paksa-at-mga-detalye': 'g4-filipino-impormasyon',
  'pahalagahan-ang-ating-kasaysayan': 'g3-makabansa-kasaysayan',
  'mga-batas-at-tulong-sa-paghahalaman': 'g4-epp-paghahalaman',
  'harvest-fish-safely': 'g6-tle-fish-selling',
  'burn-rust-or-rot': 'g4-science-materials',
  'friendly-words-for-friends': 'g4-english-word-meanings',
  'tell-my-family-how-i-feel': 'g4-gmrc-katapatan',
  'circles-halves-and-quarters': 'g2-math-circles-shapes',
  'slide-flip-turn': 'g6-math-tessellation',
  'basahin-agad-at-unawain': 'g1-reading-salita',
  'who-is-telling-the-story': 'g4-english-stories',
  'three-states-of-matter': 'g5-science-states-of-matter',
  'sabay-sabay-tayong-bumigkas': 'g1-language-pakikipag-usap',
  'formal-words-for-the-right-reader': 'g5-english-grammar',
  'sundin-ang-mga-hakbang': 'g5-filipino-impormasyon',
  'iba-iba-ang-pamilya': 'g1-makabansa-pamilya',
  'gumawa-ng-dokumentong-may-larawan': 'g5-epp-dokumento',
  'sell-fish-safely': 'g6-tle-fish-selling',
  'my-changing-self': 'g5-gmrc-buhay',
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
  'strong-teeth': 'g1-health-teeth',
  'a-check-up-when-i-am-well': 'g2-health-check-ups',
  'stop-the-dengue-mosquito': 'g3-health-dengue',
  'a-plate-that-keeps-me-well': 'g4-health-food',
  'how-vaccines-protect-us': 'g5-health-vaccines',
  'stop-germs-on-their-way': 'g6-health-germs',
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
