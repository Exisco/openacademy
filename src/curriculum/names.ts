/**
 * Names from the lesson plan in the site's language. Lesson and topic titles are not here:
 * they stay in the language the lesson is taught in.
 */
import { basisOf, getSubject, scienceIdeas, type PlannedLesson, type Subject } from './catalogue';
import { getLevel, languageNames, type Language, type Level } from './levels';

const subjectsFil: Record<string, { name: string; about?: string }> = {
  mathematics: { name: 'Matematika' },
  science: { name: 'Agham' },
  'reading-and-literacy': { name: 'Pagbasa at Literasi' },
  english: { name: 'Ingles' },
  filipino: { name: 'Filipino' },
  'life-skills': {
    name: 'Kasanayan sa Buhay',
    about: 'Mabuting asal at pagpapahalaga, batay sa Good Manners and Right Conduct (GMRC) ng DepEd, at mga sarili naming paksa tungkol sa wastong paghawak ng pera.',
  },
};
const groupsFil: Record<string, string> = {
  'Good manners and values': 'Mabuting asal at pagpapahalaga',
  'Financial literacy': 'Wastong paghawak ng pera',
};
const scienceIdeasFil: Record<string, string> = {
  'how-long-is-the-leaf': 'Pagmamasid at pagsukat ng mga halaman',
  'our-week-of-weather': 'Pagmamasid at pagtatala ng panahon',
  'paano-tumutubo-ang-munggo': 'Ang kailangan ng halaman para tumubo',
  'how-tall-is-my-plant': 'Ang pagbabago ng halaman habang lumalaki',
  'from-egg-to-butterfly': 'Ang pagbabago ng paruparo habang lumalaki',
  'words-for-finding-out': 'Paggamit ng mga pandama sa pagmamasid',
};

/** Stops the build when a new subject, group or idea has no Filipino name yet. */
function inFilipino<T>(names: Record<string, T>, key: string): T {
  if (!names[key]) throw new Error(`"${key}" has no Filipino name in src/curriculum/names.ts`);
  return names[key];
}

export const subjectIn = (language: Language, id: string): Pick<Subject, 'name' | 'about'> =>
  language === 'fil' ? inFilipino(subjectsFil, id) : getSubject(id);

export const groupIn = (language: Language, group: string) => (language === 'fil' ? inFilipino(groupsFil, group) : group);

export const scienceIdeaIn = (language: Language, planId: string): string | undefined =>
  scienceIdeas[planId] && (language === 'fil' ? inFilipino(scienceIdeasFil, planId) : scienceIdeas[planId]);

export const termIn = (language: Language, term: number) => (language === 'fil' ? `Termino ${term}` : `Term ${term}`);

/** "Ages 6 to 7" */
export const agesIn = (language: Language, { ages }: Level) =>
  language === 'fil' ? ages.replace(/^Ages? /, 'Edad ').replace(' to ', ' hanggang ') : ages;

export const languageIn = (language: Language, named: Language) => (language === 'fil' && named === 'en' ? 'Ingles' : languageNames[named]);

/** DepEd's competencies are kept in the language we have them in: Filipino for that subject, English for the rest. */
export const competencyLanguage = ({ subject }: PlannedLesson): Language => (subject === 'filipino' ? 'fil' : 'en');

export function basisIn(language: Language, plan: PlannedLesson): string {
  if (language === 'en') return basisOf(plan);
  if (plan.ownTopic) return 'Sarili naming paksa ito. Hindi ito itinapat sa kasanayan ng DepEd.';
  const { officialName, translated } = getSubject(plan.subject);
  const details = [plan.term && termIn(language, plan.term), plan.competency.code].filter(Boolean).map((d) => `, ${d}`).join('');
  return `Batay sa MATATAG curriculum ng DepEd para sa ${getLevel(plan.level).name} ${officialName ?? subjectIn(language, plan.subject).name}${details}.${translated ? ' Nasa Filipino ang kasanayang ito sa DepEd. Salin namin ang Ingles na narito.' : ''}`;
}
