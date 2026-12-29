/** The real contributors, joined to the published lessons, exams and games. */
import { getCollection } from 'astro:content';
import { examUrl, getExams } from '../exams/library';
import { gameUrl, getGames } from '../games/library';
import { getPictureBooks } from '../kindergarten/library';
import { getLessons, lessonUrl } from '../lessons/library';
import { profilesFrom, type Contributor, type Work } from './credits';

export async function getContributors(): Promise<Contributor[]> {
  const entries = await getCollection('contributors');
  return entries.map(({ id, data }) => ({ id, ...data, href: `/contributors/${id}/` }));
}

export async function getProfiles() {
  const lessons = (await getLessons()).map(({ plan, facts }): Work => ({
    kind: 'lesson', lesson: plan.id, title: plan.title, language: plan.language, level: plan.level, subject: plan.subject, href: lessonUrl(plan.id), credits: facts,
  }));
  const books = (await getPictureBooks()).map(({ plan, facts }): Work => ({
    kind: 'lesson', lesson: plan.id, title: plan.title.en, language: 'en', level: 'kinder', subject: plan.group, href: lessonUrl(plan.id), credits: facts,
  }));
  const exams = (await getExams()).map((exam): Work => ({
    kind: 'exam', lesson: exam.lesson?.id, title: exam.title, language: exam.language, level: exam.level, subject: exam.subject, href: examUrl(exam.id), credits: exam.facts,
  }));
  const games = (await getGames()).map(({ id, facts }): Work => ({
    kind: 'game', title: facts.title, language: 'en', ages: facts.ages, subject: 'life-skills', href: gameUrl(id), credits: facts,
  }));
  return profilesFrom([...books, ...lessons, ...exams, ...games], await getContributors());
}
