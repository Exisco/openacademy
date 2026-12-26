/** What search can find, in one language of the site. Built to /search.json, /fil/search.json and /ceb/search.json. */
import { getSubject, plannedLessons, topicOf } from '../curriculum/catalogue';
import { getLevel, siteLanguages, type SiteLanguage } from '../curriculum/levels';
import { groupIn, scienceIdeaIn, subjectIn, termIn } from '../curriculum/names';
import { topics } from '../curriculum/topics';
import { examUrl, getExams } from '../exams/library';
import { getLessons, lessonUrl } from '../lessons/library';
import type { Item } from './match';

const fromHome = (url: string) => url.slice(1);

/** Words families use that our own names lack. */
const alsoCalled: Record<string, string> = { mathematics: 'math maths', 'life-skills': 'gmrc values money pera', 'reading-and-literature': 'phonics stories books kuwento panitikan' };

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
    const groups = topic?.group ? siteLanguages.map((each) => groupIn(each, topic.group!)) : [];
    const ideas = siteLanguages.map((each) => scienceIdeaIn(each, plan.id));
    return {
      path: fromHome(lessonUrl(plan.id)),
      title: plan.title,
      language: plan.language,
      about: parts.objective,
      ...place(plan.level, plan.subject, plan.term),
      ...(exam && { exam: fromHome(examUrl(exam.id)) }),
      ...([facts, exam?.facts].some((f) => f?.review.status === 'pending') && { toReview: true }),
      words: [plan.title, [topic?.title, ...groups, ...ideas].filter(Boolean).join(' '), subjectWords(plan.subject), `${parts.objective} ${plan.competency.text} ${plan.competency.code ?? ''}`],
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
  return [...found, ...mixed];
}
