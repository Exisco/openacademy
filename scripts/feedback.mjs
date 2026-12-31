// Shows the scores that parents and teachers gave Mulat, and what they said about each lesson: npm run feedback. Add `-- --local` for the test database on this computer.
import { run } from './database.mjs';
import { enoughAnswers, lessonOpinions, raters, recommendScore } from '../src/usage/feedback.ts';

const rows = run('SELECT month, who, score, answers FROM feedback_scores');
const months = [...new Set(rows.map((r) => r.month))].sort().reverse();
const line = (month, name, some) => {
  const { answers, likely, between, unlikely, nps } = recommendScore(some);
  return { Month: month, Who: name, Score: nps ?? '', Answers: answers, '9 to 10': likely, '7 to 8': between, '0 to 6': unlikely, Note: answers < enoughAnswers ? 'too few to judge' : '' };
};
if (!rows.length) console.log('Nobody has rated Mulat yet.');
else {
  console.log('Score (NPS): the percent who gave 9 or 10, less the percent who gave 0 to 6. It goes from -100 to 100.');
  console.table(['All', ...months].flatMap((month) => {
    const inMonth = rows.filter((r) => month === 'All' || r.month === month);
    return [line(month, 'everyone', inMonth), ...raters.map((who) => [who, inMonth.filter((r) => r.who === who)]).filter(([, some]) => some.length).map(([who, some]) => line(month, `${who}s`, some))];
  }));
}

const lessons = lessonOpinions(run('SELECT lesson, who, answer, answers FROM lesson_ratings'));
if (!lessons.length) console.log('Nobody has rated a lesson yet.');
else {
  console.log('Lessons: parents say if it helped their child, and teachers if they would use it in class. The lowest percent of yes comes first.');
  console.table(lessons.map(({ lesson, who, yes, no, percent, few }) => ({ Lesson: lesson, Who: `${who}s`, 'Yes (%)': percent, Yes: yes, No: no, Note: few ? 'too few to judge' : '' })));
}
