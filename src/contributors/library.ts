/** The real contributors, joined to the published lessons and exams. */
import { getCollection } from 'astro:content';
import { examUrl, getExams } from '../exams/library';
import { getLessons, lessonUrl } from '../lessons/library';
import { profilesFrom, type Contributor, type Work } from './credits';

export async function getContributors(): Promise<Contributor[]> {
  const entries = await getCollection('contributors');
  return entries.map(({ id, data }) => ({ id, ...data, href: `/contributors/${id}/` }));
}

export async function getProfiles() {
  const lessons = (await getLessons()).map(({ plan, facts }): Work => ({
    kind: 'lesson', title: plan.title, language: plan.language, level: plan.level, subject: plan.subject, href: lessonUrl(plan.id), credits: facts,
  }));
  const exams = (await getExams()).map((exam): Work => ({
    kind: 'exam', title: exam.facts.title, language: exam.language, level: exam.level, subject: exam.subject, href: examUrl(exam.id), credits: exam.facts,
  }));
  return profilesFrom([...lessons, ...exams], await getContributors());
}
