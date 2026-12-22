/**
 * Made-up people and lessons that show how credits look once teachers join.
 * Only the preview builds them, at /samples/. Never move them into src/content.
 */
import type { Contributor, Work } from './credits';

const person = (id: string, name: string): Contributor => ({ id, name, team: false, ai: false, href: `/samples/contributors/${id}/` });

export const samplePeople = [
  person('sample-teacher-one', 'Sample Teacher One'),
  person('sample-teacher-two', 'Sample Teacher Two'),
  person('sample-pen-name', 'Sample Pen Name'),
];

const lesson = (id: string, title: string, level: string, subject: string, author: string, reviewers: [id: string, date: string][]): Work & { id: string } => ({
  id, kind: 'lesson', title: `Sample lesson: ${title}`, language: 'en', level, subject, href: `/samples/lessons/${id}/`,
  credits: {
    author, aiUse: 'assisted',
    review: reviewers.length
      ? { status: 'approved', reviewers: reviewers.map(([id, date]) => ({ id, date: new Date(date) })) }
      : { status: 'pending' },
  },
});

export const sampleLessons = [
  lesson('counting', 'counting', 'grade-1', 'mathematics', 'sample-teacher-one', [['sample-teacher-two', '2027-01-15'], ['sample-pen-name', '2027-01-18']]),
  lesson('rhymes', 'rhymes', 'grade-2', 'english', 'sample-teacher-one', []),
  lesson('plants', 'plants', 'grade-4', 'science', 'sample-pen-name', [['sample-teacher-one', '2027-01-20']]),
  lesson('fractions', 'fractions', 'grade-5', 'mathematics', 'sample-teacher-two', [['sample-pen-name', '2027-01-22']]),
];
