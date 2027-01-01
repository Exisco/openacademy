/** What search can find, in one language of the site. Built to /search.json, /fil/search.json and /ceb/search.json. */
import { getSubject, plannedLessons, topicOf } from '../curriculum/catalogue';
import { getLevel, siteLanguages, type SiteLanguage } from '../curriculum/levels';
import { areaIn, groupIn, scienceIdeaIn, subjectIn, termIn } from '../curriculum/names';
import { topics } from '../curriculum/topics';
import { examUrl, getExams } from '../exams/library';
import { agesIn, gameUrl, getGames, gradesFor } from '../games/library';
import { getPictureBooks } from '../kindergarten/library';
import { getLessons, lessonUrl } from '../lessons/library';
import type { Item } from './match';

const fromHome = (url: string) => url.slice(1);

const health = 'health kalusugan panglawas';
/** Words families use that our own names lack, for a subject, for a group of topics in it or for one lesson. */
const alsoCalled: Record<string, string> = {
  mathematics: 'math maths',
  'life-skills': 'gmrc values money pera',
  'reading-and-literature': 'phonics stories books kuwento panitikan',
  'Staying healthy': health,
  'my-family-keeps-me-well': health,
  'i-take-care-of-my-life': health,
  'my-changing-self': health,
};

export async function searchItems(language: SiteLanguage): Promise<Item[]> {
  const exams = await getExams();
  const place = (level: string, subject: string, term?: number) => ({
    grade: Number(level.replace('grade-', '')),
    gradeName: getLevel(level).name,
    ...(term && { term, termName: termIn(language, term) }),
    subject: subjectIn(language, subject).name,
  });
  /** A subject is found by its name in any language, whichever the reader chose. */
  const subjectWords = (id: string) => [...siteLanguages.map((each) => subjectIn(each, id).name), getSubject(id).officialName, alsoCalled[id]].filter(Boolean).join(' ');

  const order = plannedLessons.map((p) => p.id);
  const lessons = (await getLessons()).sort((a, b) => order.indexOf(a.plan.id) - order.indexOf(b.plan.id));
  const found = lessons.map(({ plan, facts, parts }): Item => {
    const exam = exams.find((e) => e.lesson?.id === plan.id);
    const topic = topics.find((t) => t.id === topicOf(plan.id));
    const groups = topic?.group ? [...siteLanguages.map((each) => groupIn(each, topic.group!)), alsoCalled[topic.group]] : [];
    const ideas = siteLanguages.map((each) => scienceIdeaIn(each, plan.id));
    return {
      path: fromHome(lessonUrl(plan.id)),
      title: plan.title,
      language: plan.language,
      about: parts.objective,
      ...place(plan.level, plan.subject, plan.term),
      ...(exam && { exam: fromHome(examUrl(exam.id)) }),
      ...([facts, exam?.facts].some((f) => f?.review.status === 'pending') && { toReview: true }),
      words: [plan.title, [topic?.title, ...groups, ...ideas].filter(Boolean).join(' '), [subjectWords(plan.subject), alsoCalled[plan.id]].filter(Boolean).join(' '), `${parts.objective} ${plan.competency.text} ${plan.competency.code ?? ''}`],
    };
  });
  const mixed = exams.filter((e) => !e.lesson).map((exam): Item => ({
    path: fromHome(examUrl(exam.id)),
    title: exam.title,
    language: exam.language,
    ...place(exam.level, exam.subject, exam.term),
    isExam: true,
    words: [exam.title, '', subjectWords(exam.subject), exam.concepts.map((c) => c.name).join(' ')],
  }));
  /** A picture book is in both languages, so its title follows the reader's. */
  const books = (await getPictureBooks()).map(({ plan, facts, goals }): Item => {
    const own = language === 'en' ? 'en' : 'fil';
    return {
      path: fromHome(lessonUrl(plan.id)),
      title: plan.title[own],
      language: own,
      about: facts.about[own],
      grade: 0,
      gradeName: getLevel('kinder').name,
      subject: areaIn(language, 'kinder', plan.group),
      ...(facts.review.status === 'pending' && { toReview: true }),
      words: [`${plan.title.en} ${plan.title.fil}`, 'kinder kindergarten preschool picture book', siteLanguages.map((each) => areaIn(each, 'kinder', plan.group)).join(' '), [plan.aim, facts.about.en, facts.about.fil, ...goals.map((goal) => goal.text)].join(' ')],
    };
  });
  const games = (await getGames()).map(({ id, facts }): Item => ({
    path: fromHome(gameUrl(id)),
    title: facts.title,
    language: 'en',
    about: facts.about,
    grades: gradesFor(facts.ages),
    gradeName: agesIn(language, facts.ages),
    subject: subjectIn(language, 'life-skills').name,
    isGame: true,
    words: [facts.title, `${facts.skill} game games play laro dula${gradesFor(facts.ages).includes(0) ? ' kinder kindergarten preschool' : ''}`, subjectWords('life-skills'), [facts.about, ...facts.learn].join(' ')],
  }));
  return [...books, ...found, ...mixed, ...games];
}
