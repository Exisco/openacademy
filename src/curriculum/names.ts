/**
 * Names from the lesson plan in the site's language. Lesson and topic titles are not here:
 * they stay in the language the lesson is taught in.
 */
import { getGroup } from '../kindergarten/plan.ts';
import { basisOf, getSubject, scienceIdeas, type PlannedLesson, type Subject } from './catalogue';
import { getLevel, languageNames, type Language, type Level, type SiteLanguage } from './levels';

type Names<T> = Record<Exclude<SiteLanguage, 'en'>, Record<string, T>>;

const subjects: Names<{ name: string; about?: string }> = {
  fil: {
    mathematics: { name: 'Matematika' },
    science: { name: 'Agham' },
    language: { name: 'Wika', about: 'Pakikipag-usap, pakikinig at pagbabahagi ng ideya sa wikang pinakakilala ng bata. Itinuturo ito sa Grade 1.' },
    'reading-and-literacy': { name: 'Pagbasa at Literasi' },
    english: { name: 'Ingles' },
    filipino: { name: 'Filipino' },
    'reading-and-literature': {
      name: 'Pagbasa at Panitikan',
      about: 'Sarili naming landas tungo sa pagkahilig sa mga kuwento, dagdag sa mga asignatura ng DepEd. Mula sa tunog ng mga letra, patungo sa maayos na pagbasa nang malakas, hanggang sa mas mahahabang kuwento.',
    },
    makabansa: { name: 'Makabansa', about: 'Ang sarili, ang pamilya, ang paaralan, ang komunidad at ang pagiging Pilipino.' },
    epp: { name: 'EPP', about: 'Edukasyong Pantahanan at Pangkabuhayan: paghahalaman, pangangalaga sa sarili at tahanan, paggawa ng mga bagay at paggamit ng computer.' },
    tle: { name: 'TLE', about: 'Technology and Livelihood Education: pag-aalaga ng isda, pangangasiwa ng tahanan, paggawa ng mga bagay at paggamit ng computer.' },
    'life-skills': {
      name: 'Kasanayan sa Buhay',
      about: 'Mabuting asal at pagpapahalaga, batay sa Good Manners and Right Conduct (GMRC) ng DepEd, at mga sarili naming paksa tungkol sa pananatiling malusog at wastong paghawak ng pera.',
    },
  },
  ceb: {
    mathematics: { name: 'Matematika' },
    science: { name: 'Siyensya' },
    language: { name: 'Pinulongan', about: 'Pagpakigsulti, pagpaminaw ug pagpaambit og ideya sa pinulongan nga labing nailhan sa bata. Gitudlo kini sa Grade 1.' },
    'reading-and-literacy': { name: 'Pagbasa ug Literasi' },
    english: { name: 'Iningles' },
    filipino: { name: 'Filipino' },
    'reading-and-literature': {
      name: 'Pagbasa ug Literatura',
      about: 'Kaugalingon namong dalan aron malingaw sa mga istorya, dugang sa mga asignatura sa DepEd. Gikan sa tingog sa mga letra, ngadto sa hapsay nga pagbasa og kusog, hangtod sa mas tag-as nga mga istorya.',
    },
    makabansa: { name: 'Makabansa', about: 'Ang kaugalingon, ang pamilya, ang eskwelahan, ang komunidad ug ang pagka-Pilipino.' },
    epp: { name: 'EPP', about: 'Edukasyong Pantahanan at Pangkabuhayan: pagpananom, pag-atiman sa kaugalingon ug sa balay, paghimo og mga butang ug paggamit og computer.' },
    tle: { name: 'TLE', about: 'Technology and Livelihood Education: pagbuhi og isda, pagdumala sa balay, paghimo og mga butang ug paggamit og computer.' },
    'life-skills': {
      name: 'Kahanas sa Kinabuhi',
      about: 'Maayong pamatasan ug mga hiyas, gibase sa Good Manners and Right Conduct (GMRC) sa DepEd, ug kaugalingon namong mga hilisgutan bahin sa pagpabiling himsog ug hustong pagdumala sa kwarta.',
    },
  },
};
const groups: Names<string> = {
  fil: {
    'Good manners and values': 'Mabuting asal at pagpapahalaga',
    'Financial literacy': 'Wastong paghawak ng pera',
    'Staying healthy': 'Pananatiling malusog',
    'Stage 1: Letter sounds': 'Yugto 1: Tunog ng mga letra',
    'Stage 2: Reading aloud smoothly': 'Yugto 2: Maayos na pagbasa nang malakas',
    'Stage 3: Understanding longer stories': 'Yugto 3: Pag-unawa sa mas mahahabang kuwento',
  },
  ceb: {
    'Good manners and values': 'Maayong pamatasan ug mga hiyas',
    'Financial literacy': 'Hustong pagdumala sa kwarta',
    'Staying healthy': 'Pagpabiling himsog',
    'Stage 1: Letter sounds': 'Ang-ang 1: Tingog sa mga letra',
    'Stage 2: Reading aloud smoothly': 'Ang-ang 2: Hapsay nga pagbasa og kusog',
    'Stage 3: Understanding longer stories': 'Ang-ang 3: Pagsabot sa mas tag-as nga mga istorya',
  },
};
const ideas: Names<string> = {
  fil: {
    'how-long-is-the-leaf': 'Pagmamasid at pagsukat ng mga halaman',
    'our-week-of-weather': 'Pagmamasid at pagtatala ng panahon',
    'paano-tumutubo-ang-munggo': 'Ang kailangan ng halaman para tumubo',
    'how-tall-is-my-plant': 'Ang pagbabago ng halaman habang lumalaki',
    'from-egg-to-butterfly': 'Ang pagbabago ng paruparo habang lumalaki',
    'words-for-finding-out': 'Paggamit ng mga pandama sa pagmamasid',
  },
  ceb: {
    'how-long-is-the-leaf': 'Pag-obserbar ug pagsukod sa mga tanom',
    'our-week-of-weather': 'Pag-obserbar ug pagtala sa panahon',
    'paano-tumutubo-ang-munggo': 'Ang gikinahanglan sa tanom aron motubo',
    'how-tall-is-my-plant': 'Ang kausaban sa tanom samtang nagdako',
    'from-egg-to-butterfly': 'Ang kausaban sa alibangbang samtang nagdako',
    'words-for-finding-out': 'Paggamit sa mga igbalati sa pag-obserbar',
  },
};
const words = {
  en: { term: 'Term', ages: 'Ages', to: 'to', english: 'English' },
  fil: { term: 'Termino', ages: 'Edad', to: 'hanggang', english: 'Ingles' },
  ceb: { term: 'Termino', ages: 'Edad', to: 'hangtod', english: 'Iningles' },
};

/** Stops the build when a new subject, group or idea has no name in this language yet. */
function translated<T>(names: Names<T>, language: SiteLanguage, key: string, english: T): T {
  if (language === 'en') return english;
  const name = names[language][key];
  if (!name) throw new Error(`"${key}" has no "${language}" name in src/curriculum/names.ts`);
  return name;
}

export const subjectIn = (language: SiteLanguage, id: string): Pick<Subject, 'name' | 'about'> => translated(subjects, language, id, getSubject(id));

/** Subjects that go by DepEd's full name in the competency list. It is the same in every language. */
const fullNames: Record<string, string> = {
  gmrc: getSubject('life-skills').officialName!,
  epp: getSubject('epp').officialName!,
  tle: getSubject('tle').officialName!,
  // DepEd's list for Kindergarten isn't split into subjects.
  kindergarten: 'Kindergarten',
};

/** A subject's name on the competency pages, which follow DepEd's subjects and not ours. */
export const competencySubjectIn = (language: SiteLanguage, id: string): string => fullNames[id] ?? subjectIn(language, id).name;

/** The subject of a grade's lesson, or the group that a Kindergarten lesson is in. */
export const areaIn = (language: SiteLanguage, level: string, id: string): string => (level === 'kinder' ? getGroup(id).name[language] : subjectIn(language, id).name);

export const groupIn = (language: SiteLanguage, group: string) => translated(groups, language, group, group);

export const scienceIdeaIn = (language: SiteLanguage, planId: string): string | undefined =>
  scienceIdeas[planId] && translated(ideas, language, planId, scienceIdeas[planId]);

/** The heading of a grade's own page. */
export const gradeTitle = (language: SiteLanguage, level: string) => {
  const { name } = getLevel(level);
  return { en: `${name} lessons`, fil: `Mga aralin sa ${name}`, ceb: `Mga leksyon sa ${name}` }[language];
};

export const termIn = (language: SiteLanguage, term: number) => `${words[language].term} ${term}`;

/** "Ages 6 to 7" */
export const agesIn = (language: SiteLanguage, { ages }: Level) =>
  language === 'en' ? ages : ages.replace(/^Ages?/, words[language].ages).replace(' to ', ` ${words[language].to} `);

export const languageIn = (language: SiteLanguage, named: Language) => (named === 'en' ? words[language].english : languageNames[named]);

/** DepEd's competencies are kept in the language we have them in: Filipino for these subjects, English for the rest. */
export const competencyLanguage = ({ subject }: PlannedLesson): Language => (['filipino', 'makabansa', 'epp'].includes(subject) ? 'fil' : 'en');

const basis = {
  fil: {
    own: 'Sarili naming paksa ito. Hindi ito itinapat sa kasanayan ng DepEd.',
    from: (grade: string, subject: string) => `Batay sa MATATAG curriculum ng DepEd para sa ${grade} ${subject}`,
    translated: 'Nasa Filipino ang kasanayang ito sa DepEd. Salin namin ang Ingles na narito.',
  },
  ceb: {
    own: 'Kaugalingon namong hilisgutan kini. Wala kini ipares sa kahanas sa DepEd.',
    from: (grade: string, subject: string) => `Gibase sa MATATAG curriculum sa DepEd para sa ${grade} ${subject}`,
    translated: 'Naa sa Filipino kining kahanasa sa DepEd. Kami ang naghubad sa Iningles nga naa dinhi.',
  },
};

export function basisIn(language: SiteLanguage, plan: PlannedLesson): string {
  if (language === 'en') return basisOf(plan);
  const say = basis[language];
  if (plan.ownTopic) return say.own;
  const { officialName, translated } = getSubject(plan.subject);
  const details = [plan.term && termIn(language, plan.term), plan.competency.code].filter(Boolean).map((d) => `, ${d}`).join('');
  return `${say.from(getLevel(plan.level).name, officialName ?? subjectIn(language, plan.subject).name)}${details}.${translated ? ` ${say.translated}` : ''}`;
}
