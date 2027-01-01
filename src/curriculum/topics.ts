/**
 * Topics on the Subjects pages, in teaching order. A selection, not everything DepEd
 * asks for. Titles are our own words for children, so never present them as DepEd's;
 * the Filipino ones still need a Filipino teacher's check.
 * Ids are permanent: src/curriculum/catalogue.ts places each lesson under one.
 */
import type { Language } from './levels';

export interface Topic {
  id: string;
  level: string;
  subject: string;
  title: string;
  language: Language;
  /** Splits a subject that covers more than one kind of thing. */
  group?: string;
}

const inFilipino = ['filipino', 'reading-and-literacy', 'language', 'makabansa', 'epp'];

const under = (subject: string, grade: number, titles: Record<string, string>, more: Partial<Topic> = {}): Topic[] =>
  Object.entries(titles).map(([id, title]) => ({
    id, level: `grade-${grade}`, subject, title, language: inFilipino.includes(subject) ? 'fil' : 'en', ...more,
  }));

const values = (grade: number, titles: Record<string, string>) =>
  under('life-skills', grade, titles, { group: 'Good manners and values' });
const money = (grade: number, titles: Record<string, string>) => under('life-skills', grade, titles, { group: 'Financial literacy' });
const health = (grade: number, titles: Record<string, string>) => under('life-skills', grade, titles, { group: 'Staying healthy' });

/** Reading and Literature goes by stage, not by term. */
const stages = { 1: 'Stage 1: Letter sounds', 2: 'Stage 2: Reading aloud smoothly', 3: 'Stage 3: Understanding longer stories' };
const stage = (number: keyof typeof stages, grade: number, language: Language, titles: Record<string, string>) =>
  under('reading-and-literature', grade, titles, { group: stages[number], language });

export const topics: Topic[] = [
  ...under('mathematics', 1, {
    'g1-math-shapes': 'Shapes',
    'g1-math-numbers-100': 'Numbers up to 100',
    'g1-math-adding': 'Adding',
    'g1-math-length': 'How long is it?',
    'g1-math-pictographs': 'Picture graphs',
    'g1-math-subtracting': 'Taking away',
    'g1-math-patterns-fractions': 'Patterns, halves and quarters',
    'g1-math-money-time': 'Money and time',
  }),
  ...under('mathematics', 2, {
    'g2-math-circles-shapes': 'Circles and shapes',
    'g2-math-numbers-1000': 'Numbers up to 1000',
    'g2-math-adding-money': 'Adding numbers and money',
    'g2-math-length': 'Measuring length',
    'g2-math-subtracting': 'Subtracting',
    'g2-math-multiply-divide': 'Multiplying and dividing',
    'g2-math-fractions': 'Fractions',
    'g2-math-time': 'Telling time',
  }),
  ...under('mathematics', 3, {
    'g3-math-area': 'Area',
    'g3-math-lines': 'Points and lines',
    'g3-math-numbers-10000': 'Numbers up to 10 000',
    'g3-math-mass-capacity': 'How heavy? How much?',
    'g3-math-add-subtract': 'Adding and subtracting',
    'g3-math-graphs': 'Tables and bar graphs',
    'g3-math-multiplication': 'Multiplying',
    'g3-math-division': 'Dividing',
  }),
  ...under('mathematics', 4, {
    'g4-math-angles': 'Angles',
    'g4-math-triangles-quadrilaterals': 'Triangles and four-sided shapes',
    'g4-math-numbers-million': 'Numbers up to a million',
    'g4-math-mdas': 'Which step comes first?',
    'g4-math-units': 'Changing units',
    'g4-math-fractions': 'Fractions',
    'g4-math-line-graphs': 'Tables and line graphs',
    'g4-math-decimals': 'Decimals',
  }),
  ...under('mathematics', 5, {
    'g5-math-time-zones': 'Time around the world',
    'g5-math-multiply-fractions': 'Multiplying fractions',
    'g5-math-area': 'Area of shapes',
    'g5-math-divide-fractions': 'Dividing fractions',
    'g5-math-decimals': 'Decimals',
    'g5-math-primes': 'Prime and composite numbers',
    'g5-math-probability': 'Chance',
    'g5-math-solids': 'Prisms and pyramids',
  }),
  ...under('mathematics', 6, {
    'g6-math-tessellation': 'Tiling patterns',
    'g6-math-decimals': 'Working with decimals',
    'g6-math-ratio': 'Ratios',
    'g6-math-percent': 'Percentages',
    'g6-math-exponents': 'Exponents',
    'g6-math-volume': 'Volume',
    'g6-math-circles': 'Circles',
    'g6-math-pie-graphs': 'Pie graphs',
  }),
  ...under('science', 3, {
    'g3-science-daily-life': 'Science around us',
    'g3-science-materials': 'What things are made of',
    'g3-science-living-things': 'Living things',
    'g3-science-basic-needs': 'What living things need',
    'g3-science-moving-objects': 'How things move',
    'g3-science-light-sound': 'Light and sound',
    'g3-science-weather': 'Weather',
    'g3-science-sky': 'The sky above us',
  }),
  ...under('science', 4, {
    'g4-science-inventions': 'Scientists and inventions',
    'g4-science-materials': 'Materials and how they change',
    'g4-science-body-plants': 'Inside plants and animals',
    'g4-science-habitats': 'Where plants and animals live',
    'g4-science-food-chains': 'Food chains',
    'g4-science-magnets': 'Magnets',
    'g4-science-energy': 'Sound, light and heat',
    'g4-science-weather': 'Weather',
  }),
  ...under('science', 5, {
    'g5-science-states-of-matter': 'Solids, liquids and gases',
    'g5-science-living-groups': 'Plants, animals and tiny living things',
    'g5-science-body-systems': 'Body systems',
    'g5-science-life-cycles': 'Life cycles',
    'g5-science-forces': 'Pushes, pulls and other forces',
    'g5-science-circuits': 'Electricity',
    'g5-science-water-cycle': 'The water cycle',
    'g5-science-solar-system': 'The solar system',
  }),
  ...under('science', 6, {
    'g6-science-matter-changes': 'How matter changes',
    'g6-science-mixtures': 'Mixtures',
    'g6-science-circulatory': 'Heart and blood',
    'g6-science-plant-reproduction': 'How plants make new plants',
    'g6-science-food-webs': 'Food webs',
    'g6-science-simple-machines': 'Simple machines',
    'g6-science-volcanoes': 'Volcanoes and staying safe',
    'g6-science-earth-motions': 'How the Earth moves',
  }),
  ...under('english', 2, {
    'g2-english-rhymes-sounds': 'Rhymes and sounds',
    'g2-english-phonics': 'Sounds and letters',
    'g2-english-words': 'New words',
    'g2-english-sentences': 'Making sentences',
    'g2-english-understanding': 'Understanding what I read',
    'g2-english-writing': 'Telling and writing',
  }),
  ...under('english', 3, {
    'g3-english-phonics': 'Sounds and letters',
    'g3-english-words': 'New words',
    'g3-english-sentences': 'Making sentences',
    'g3-english-understanding': 'Understanding what I read',
    'g3-english-writing': 'Telling and writing',
  }),
  ...under('english', 4, {
    'g4-english-stories': 'Stories',
    'g4-english-sound-devices': 'Playing with sounds',
    'g4-english-information': 'Reading for information',
    'g4-english-word-parts': 'Word parts',
    'g4-english-word-meanings': 'What words mean',
    'g4-english-grammar': 'Grammar',
    'g4-english-visuals': 'Reading pictures',
  }),
  ...under('english', 5, {
    'g5-english-stories': 'Stories and plots',
    'g5-english-figures': 'Similes, metaphors and more',
    'g5-english-main-idea': 'Main idea and details',
    'g5-english-fact-opinion': 'Fact or opinion?',
    'g5-english-grammar': 'Grammar',
    'g5-english-media': 'Pictures, sound and video',
  }),
  ...under('english', 6, {
    'g6-english-stories': 'Stories and flashbacks',
    'g6-english-main-idea': 'Main idea and details',
    'g6-english-persuasion': 'Persuading people',
    'g6-english-purpose': 'Why authors write',
    'g6-english-propaganda': 'Spotting propaganda',
    'g6-english-grammar': 'Grammar',
    'g6-english-media': 'Pictures and video',
  }),
  ...under('filipino', 2, {
    'g2-filipino-tunog': 'Mga tunog at tugma',
    'g2-filipino-salita-tunog': 'Mga tunog at salita',
    'g2-filipino-talasalitaan': 'Mga bagong salita',
    'g2-filipino-pangungusap': 'Pagbuo ng pangungusap',
    'g2-filipino-pag-unawa': 'Pag-unawa sa binasa',
    'g2-filipino-pagbuo': 'Pagkukuwento at pagsulat',
  }),
  ...under('filipino', 3, {
    'g3-filipino-salita-tunog': 'Mga tunog at salita',
    'g3-filipino-talasalitaan': 'Mga bagong salita',
    'g3-filipino-pangungusap': 'Pagbuo ng pangungusap',
    'g3-filipino-pag-unawa': 'Pag-unawa sa binasa',
    'g3-filipino-pagbuo': 'Pagkukuwento at pagsulat',
  }),
  ...under('filipino', 4, {
    'g4-filipino-alamat-pabula': 'Mga alamat at pabula',
    'g4-filipino-kuwentong-bayan': 'Mga kuwentong-bayan at tula',
    'g4-filipino-mito-epiko': 'Mga mito at epiko',
    'g4-filipino-impormasyon': 'Pagbasa para sa impormasyon',
    'g4-filipino-bahagi-ng-pananalita': 'Mga bahagi ng pananalita',
    'g4-filipino-tayutay': 'Mga tayutay',
  }),
  ...under('filipino', 5, {
    'g5-filipino-mito-epiko': 'Mga mito at epiko',
    'g5-filipino-maikling-kuwento': 'Mga maikling kuwento at dula',
    'g5-filipino-balita': 'Mga balita',
    'g5-filipino-impormasyon': 'Pagbasa para sa impormasyon',
    'g5-filipino-pangungusap': "Iba't ibang pangungusap",
    'g5-filipino-pandiwa': 'Mga pandiwa',
    'g5-filipino-tayutay': 'Mga tayutay',
  }),
  ...under('filipino', 6, {
    'g6-filipino-tula-dula': 'Mga tula at dula',
    'g6-filipino-maikling-kuwento': 'Mga maikling kuwento',
    'g6-filipino-nobela': 'Mga nobela',
    'g6-filipino-eksposisyon': 'Mga sanaysay at artikulo',
    'g6-filipino-editoryal': 'Mga editoryal',
    'g6-filipino-denotasyon': 'Kahulugan ng mga salita',
    'g6-filipino-pandiwa': 'Mga pandiwa',
  }),
  ...under('reading-and-literacy', 1, {
    'g1-reading-tunog': 'Mga tunog at tugma',
    'g1-reading-letra': 'Mga letra at tunog',
    'g1-reading-salita': 'Mga salita',
    'g1-reading-aklat': 'Kilalanin ang aklat',
    'g1-reading-pag-unawa': 'Pag-unawa sa binasa',
    'g1-reading-pagkukuwento': 'Pagkukuwento',
  }),
  ...stage(1, 1, 'fil', { 'g1-literature-munting-aklat': 'Mga munting aklat', 'g1-literature-tugma': 'Mga tugma' }),
  ...stage(1, 1, 'en', { 'g1-literature-listen': 'Stories and rhymes to listen to' }),
  ...stage(1, 2, 'en', { 'g2-literature-tiny-books': 'Tiny English books' }),
  ...stage(2, 2, 'fil', { 'g2-literature-kuwentong-bayan': 'Mga kuwentong-bayan at pabula' }),
  ...stage(2, 3, 'fil', { 'g3-literature-alamat-pabula': 'Mga alamat, pabula at kuwentong-bayan', 'g3-literature-tula': 'Mga tula' }),
  ...stage(2, 3, 'en', { 'g3-literature-english-stories': 'Short stories and poems', 'g3-literature-classics': 'English classics' }),
  ...stage(3, 4, 'fil', { 'g4-literature-mito-alamat': 'Mga mito at alamat' }),
  ...stage(3, 4, 'en', { 'g4-literature-rizal': 'Stories from Rizal', 'g4-literature-classics': 'English classics' }),
  ...stage(3, 5, 'fil', { 'g5-literature-epiko': 'Mga epiko at mahahabang tula', 'g5-literature-kuwento-tula': 'Mga kuwento at tula' }),
  ...stage(3, 5, 'en', { 'g5-literature-english': 'Stories in English' }),
  ...stage(3, 6, 'fil', { 'g6-literature-noli-fili': 'Noli Me Tangere at El Filibusterismo', 'g6-literature-florante': 'Florante at Laura' }),
  ...stage(3, 6, 'en', { 'g6-literature-english': 'Rizal and Shakespeare in English' }),
  ...under('language', 1, {
    'g1-language-pakikipag-usap': 'Pakikipag-usap sa iba',
    'g1-language-ideya': 'Pagsasabi ng ideya',
    'g1-language-mga-wika': 'Ang iba’t ibang wika',
    'g1-language-teksto': 'Pakikinig at panonood',
    'g1-language-paglikha': 'Pagkukuwento at pagguhit',
  }),
  ...under('makabansa', 1, {
    'g1-makabansa-sarili': 'Ako ay natatangi',
    'g1-makabansa-pamilya': 'Ang aking pamilya',
    'g1-makabansa-paaralan': 'Ang aking paaralan',
    'g1-makabansa-pamayanan': 'Ang aking pamayanan',
  }),
  ...under('makabansa', 2, {
    'g2-makabansa-komunidad': 'Ang aking komunidad',
    'g2-makabansa-kultura': 'Ang ating kultura',
    'g2-makabansa-kabuhayan': 'Hanapbuhay at serbisyo',
    'g2-makabansa-pakikipagkapwa': 'Pakikipagkapwa',
  }),
  ...under('makabansa', 3, {
    'g3-makabansa-kasaysayan': 'Ang komunidad noon at ngayon',
    'g3-makabansa-sining-kultura': 'Sining, kultura at mga sagisag',
    'g3-makabansa-pilipino': 'Ako ay Pilipino',
    'g3-makabansa-aktibo': 'Aktibong batang Pilipino',
  }),
  ...under('epp', 4, {
    'g4-epp-paghahalaman': 'Pagtatanim at pag-aalaga ng halaman',
    'g4-epp-pag-aani': 'Pag-aani at pagbebenta',
    'g4-epp-sarili': 'Pangangalaga sa sarili',
    'g4-epp-tahanan': 'Mga gawain sa tahanan',
    'g4-epp-pagguhit': 'Pagsusukat at pagguhit',
    'g4-epp-proyekto': 'Mga proyektong gawa sa recycled na gamit',
    'g4-epp-computer': 'Ang computer at internet',
    'g4-epp-dokumento': 'Paggawa ng dokumento at algorithm',
  }),
  ...under('epp', 5, {
    'g5-epp-internet': 'Ligtas na paggamit ng internet',
    'g5-epp-dokumento': 'Paggawa ng dokumento at spreadsheet',
    'g5-epp-coding': 'Block coding',
  }),
  ...under('tle', 6, {
    'g6-tle-fish': 'Raising fish',
    'g6-tle-fish-selling': 'Harvesting and selling fish',
    'g6-tle-family': 'Family resources and budget',
    'g6-tle-kitchen': 'Cooking and keeping food',
    'g6-tle-making': 'Wood, metal and electrical work',
    'g6-tle-online': 'Working online safely',
    'g6-tle-documents': 'Documents, slides and spreadsheets',
    'g6-tle-coding': 'Coding stories and games',
  }),
  ...values(1, {
    'g1-gmrc-tiwala': 'I can do it!',
    'g1-gmrc-pag-iimpok': 'Keep trying and save',
    'g1-gmrc-pasasalamat': 'Saying thank you',
    'g1-gmrc-paggalang': 'Respecting others',
    'g1-gmrc-pagtulong': 'Helping my family',
    'g1-gmrc-pagbabahagi': 'Sharing',
    'g1-gmrc-kalinisan': 'Keeping clean',
    'g1-gmrc-malasakit': 'Caring for others',
  }),
  ...values(2, {
    'g2-gmrc-sarili': 'I am important',
    'g2-gmrc-masinop': "Don't waste things",
    'g2-gmrc-malasakit': 'Caring for others',
    'g2-gmrc-pasensiya': 'Being patient',
    'g2-gmrc-katapatan': 'Telling the truth',
    'g2-gmrc-pagtulong': 'Helping others',
    'g2-gmrc-pakikipagkaibigan': 'Making friends',
    'g2-gmrc-bayan': 'I love my country',
  }),
  ...values(3, {
    'g3-gmrc-tiwala': 'Believing in myself',
    'g3-gmrc-malasakit': 'Caring for others',
    'g3-gmrc-responsable': 'Being responsible',
    'g3-gmrc-paggalang': 'Respecting others',
    'g3-gmrc-pakikiisa': 'Working together',
    'g3-gmrc-pagkukusa': 'Doing things without being told',
    'g3-gmrc-masinop': 'Using things again',
    'g3-gmrc-bayan': 'Loving our country',
  }),
  ...values(4, {
    'g4-gmrc-sarili': 'What makes me special',
    'g4-gmrc-katapatan': 'Honesty',
    'g4-gmrc-pananagutan': 'Taking responsibility',
    'g4-gmrc-pagtitipid': 'Being thrifty and saving',
    'g4-gmrc-tiyaga': 'Not giving up',
    'g4-gmrc-malasakit': 'Caring for others',
    'g4-gmrc-paggalang': 'Treating everyone fairly',
    'g4-gmrc-kababaang-loob': 'Being humble',
    'g4-gmrc-nasyonalismo': 'Loving our country',
  }),
  ...values(5, {
    'g5-gmrc-buhay': 'Valuing life',
    'g5-gmrc-pag-iimpok': 'Being on time and saving',
    'g5-gmrc-masinop': 'Using things wisely',
    'g5-gmrc-malasakit': 'Caring for others',
    'g5-gmrc-paggalang': 'Respecting family and elders',
    'g5-gmrc-pananagutan': 'Taking responsibility',
    'g5-gmrc-pag-asa': 'Hope',
    'g5-gmrc-nasyonalismo': 'Loving our country',
  }),
  ...values(6, {
    'g6-gmrc-pagpapasiya': 'Making good decisions',
    'g6-gmrc-malasakit': 'Caring for others',
    'g6-gmrc-lakas-ng-loob': 'Courage against bullying',
    'g6-gmrc-sipag': 'Working hard',
    'g6-gmrc-kawanggawa': 'Giving and volunteering',
    'g6-gmrc-katarungan': 'Being fair',
    'g6-gmrc-pananagutan': 'Taking responsibility',
    'g6-gmrc-nasyonalismo': 'Loving our country',
  }),
  ...money(1, {
    'g1-money-needs-wants': 'Needs and wants',
    'g1-money-care': 'Taking care of our things',
  }),
  ...money(2, {
    'g2-money-paying': 'Paying with coins and bills',
    'g2-money-earning': 'Where money comes from',
  }),
  ...money(3, {
    'g3-money-saving': 'Saving',
    'g3-money-sharing': 'Sharing and helping',
  }),
  ...money(4, {
    'g4-money-choices': 'Choosing how to spend',
    'g4-money-selling': 'Making and selling',
  }),
  ...money(5, {
    'g5-money-budget': 'Making a budget',
    'g5-money-prices': 'Comparing prices',
  }),
  ...money(6, {
    'g6-money-scams': 'Spotting scams',
    'g6-money-borrowing': 'Borrowing and paying back',
  }),
  ...health(1, { 'g1-health-teeth': 'Taking care of my teeth' }),
  ...health(2, { 'g2-health-check-ups': 'Check-ups' }),
  ...health(3, { 'g3-health-dengue': 'Stopping dengue' }),
  ...health(4, { 'g4-health-food': 'Eating well' }),
  ...health(5, { 'g5-health-vaccines': 'Vaccines' }),
  ...health(6, { 'g6-health-germs': 'How diseases spread' }),
];
