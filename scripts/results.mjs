// Shows whether lessons go with better exam marks, and which questions to look at. Run `npm run results`, which builds the site first.
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { compare, enough, overall, questionResult, verdict } from '../src/usage/results.ts';

/** The live database, unless `--local` or other Wrangler options are given. */
const where = process.argv.length > 2 ? process.argv.slice(2) : ['--remote'];
const query = 'SELECT * FROM exam_results; SELECT * FROM answer_results';
const answer = execFileSync('npx', ['wrangler', 'd1', 'execute', 'openacademy', ...where, '--json', '--command', query], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'inherit'] });
const [results, answers] = JSON.parse(answer).map((r) => r.results);

const keys = new Map(readdirSync('dist/exams', { withFileTypes: true }).filter((f) => f.isDirectory())
  .map(({ name }) => [name, JSON.parse(readFileSync(`dist/exams/${name}/key.json`, 'utf8'))]));
const sum = (rows, name) => rows.reduce((n, r) => n + r[name], 0);
const cell = (text) => String(text).replace(/\s+/g, ' ').replaceAll('|', '\\|').trim();
const table = (heads, rows) => [heads, heads.map(() => '---'), ...rows].map((r) => `| ${r.map(cell).join(' | ')} |`).join('\n');
const signed = (n) => `${n > 0 ? '+' : ''}${n.toFixed(0)}`;
const mean = (g, show = (n) => `${n.toFixed(0)}%`) => (g.tries ? `${show(g.mean)} (${g.tries})` : 'none yet');
const gap = (d) => (d ? `${signed(d.points)} ± ${d.margin.toFixed(0)}, ${verdict(d)}` : verdict(d));

const exams = [...keys].map(([id, key]) => {
  const all = results.filter((r) => r.exam === id);
  const now = all.filter((r) => r.edition === key.edition);
  return { id, key, all, now, ...compare(now) };
}).filter((e) => e.all.length);

const print = (...lines) => console.log(`${lines.join('\n\n')}\n`);
print('# Do the lessons help?',
  `${sum(results, 'tries')} finished tries. The number of tries is in brackets. A difference needs ${enough} tries on each side, and is followed by its 95% range.`,
  'Children choose for themselves whether to read a lesson, so a difference can also come from who reads. Later tries are the better sign: they compare a child with the same child\'s last try.');
if (!exams.length) print('No results yet.');
else {
  print('## All exams together',
    table(['', 'Lesson finished against lesson not opened'], [
      ['First tries, points out of 100', gap(overall(exams.map((e) => e.first)))],
      ['Later tries, points gained since the last one', gap(overall(exams.map((e) => e.later)))],
    ]));
  const rows = (part, show) => exams.map((e) => [e.id, mean(e[part].none, show), mean(e[part].opened, show), mean(e[part].finished, show), gap(e[part].difference)]);
  const heads = ['Exam', 'Lesson not opened', 'Lesson opened', 'Lesson finished', 'Finished against not opened'];
  print('## First tries: average marks', table(heads, rows('first')));
  print('## Later tries: points gained since the last try', table(heads, rows('later', signed)));

  const questions = exams.flatMap(({ id, key }) => key.questions.map((q) => ({ id, q, ...questionResult(answers.filter((a) => a.exam === id && a.question === q.id), q.right) })))
    .filter((r) => r.all.tries >= enough)
    .map((r) => ({ ...r, notes: [
      r.wrong?.beatsRight && 'a wrong choice beats the right one: check the answer and the wording',
      verdict(r.difference) === 'lower' && 'lower after the lesson: check that the lesson teaches this',
      r.all.mean > 95 && 'almost everyone gets it: may be too easy',
    ].filter(Boolean) }))
    .sort((a, b) => a.all.mean - b.all.mean);
  const listed = questions.filter((r, i) => r.notes.length || i < 20);
  print('## Questions to look at, hardest first', listed.length
    ? table(['Exam', 'Question', 'Right on a first try', 'Most picked wrong choice', 'Finished against not opened', 'Look at'],
      listed.map((r) => [r.id, r.q.ask.replace(/```[\s\S]*?```/g, '(picture)'), mean(r.all), r.wrong ? `${r.q.choices[r.wrong.choice]} (${r.wrong.times})` : 'none', gap(r.difference), r.notes.join('; ')]))
    : `No question has ${enough} first answers yet.`);

  const editions = exams.flatMap(({ id, key, all }) => {
    const names = [...new Set(all.map((r) => r.edition))];
    return names.length < 2 && names[0] === key.edition ? [] : names.map((edition) => {
      const { first } = compare(all.filter((r) => r.edition === edition));
      return [id, edition === key.edition ? 'as it is here' : edition, mean(first.none), mean(first.finished)];
    });
  });
  if (editions.length) print('## Before and after a change to the lesson or exam', 'Average marks on first tries. The parts above use only the wording in this copy of the repository.',
    table(['Exam', 'Wording', 'Lesson not opened', 'Lesson finished'], editions));
}
