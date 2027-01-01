import type { objectAlone } from '../lessons/pictures';

/** The colour each subject has all over the school. White text on every one of them passes 4.5:1. */
export const subjectColours: Record<string, string> = {
  mathematics: '#d8352a',
  science: '#1b7f45',
  language: '#9a5b00',
  'reading-and-literacy': '#1b7f45',
  english: '#2b56c9',
  filipino: '#b04a00',
  'reading-and-literature': '#5b3a9e',
  makabansa: '#0c7690',
  epp: '#4f6b1c',
  tle: '#0c7690',
  'life-skills': '#a3357c',
};

/** Each grade's door in the corridor, and its number block at the foot of the page. */
export const gradeColours: Record<string, string> = {
  kinder: '#b3306b',
  'grade-1': '#d8352a',
  'grade-2': '#c85600',
  'grade-3': '#1b7f45',
  'grade-4': '#0c7690',
  'grade-5': '#2b56c9',
  'grade-6': '#5b3a9e',
};

/** Each grade's walls and floor. They get calmer as children get older. */
export const roomColours: Record<string, string> = {
  kinder: '--wall: #c9ecdd; --panel: #f2a65a; --floor: #a5672f; --skirting: #7a4a1e',
  'grade-1': '--wall: #ffdd75; --panel: #46b3a0; --floor: #b23a2a; --skirting: #8c2a1d',
  'grade-2': '--wall: #ffc9a3; --panel: #4f9fd0; --floor: #8a5a2b; --skirting: #6b431d',
  'grade-3': '--wall: #cdebae; --panel: #eab54a; --floor: #7a4a1e; --skirting: #5c3614',
  'grade-4': '--wall: #b4e2ee; --panel: #6fb58c; --floor: #7a4a1e; --skirting: #5c3614',
  'grade-5': '--wall: #c3d5ee; --panel: #7d9cc9; --floor: #6e3a30; --skirting: #54291f',
  'grade-6': '--wall: #d3cfe9; --panel: #8f88bd; --floor: #4b3a5e; --skirting: #382a49',
};

/** The thing in the window of each grade's door, with a colour of its own. */
export const gradeDoors: Record<string, [thing: Parameters<typeof objectAlone>[0], fill: string]> = {
  kinder: ['star', '#ffd15c'],
  'grade-1': ['mango', '#ffd15c'],
  'grade-2': ['fish', '#8ed6f0'],
  'grade-3': ['sprout', '#9bdb6b'],
  'grade-4': ['butterfly', '#ffb347'],
  'grade-5': ['sun', '#ffd15c'],
  'grade-6': ['cloud', '#cfe6ff'],
};
