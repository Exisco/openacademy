/**
 * The exam file that `npm run admin -- collect` leaves beside a new lesson, for a person to fill in.
 * Everything they must decide is blank, and src/exams/format.ts refuses blanks, so an unfinished
 * exam can't be published. The writer is blank too: whoever writes the questions may not be the
 * teacher who wrote the lesson.
 */
import type { PlannedLesson } from '../curriculum/catalogue';
import { perLevel } from './drawing.ts';

const question = (level: string) => `      - ask: ""
        level: ${level}
        choices: ["", "", ""]
        answer: ""
        why: ""
`;
const concept = `  - name: ""
    questions:
${question('easy').repeat(perLevel)}${question('hard').repeat(perLevel)}`;

export const starterExam = (plan: PlannedLesson) => `# Practice exam for "${plan.title}". Fill in every "", then run \`npm test\`.
# Write it in ${plan.language === 'fil' ? 'Filipino' : 'English'}. The lesson is about: ${plan.competency.text}
#
# author   Who writes these questions: a file in src/content/contributors, without .yaml.
# aiUse    none, assisted or drafted.
# name     What the child practises. Use 2 to 4 concepts, with at least ${perLevel} easy and ${perLevel} hard questions each.
# level    easy: one step, straight from the lesson. hard: more steps, bigger numbers or a new situation.
#          Each try asks one easy and one hard question from every concept.
# answer   The right choice, word for word. Vary where it sits among the choices.
# why      Shown with the marks, whether the child was right or wrong.
plan: ${plan.id}
minutes: 5
each: 2
author: ""
aiUse: ""
review:
  status: pending
concepts:
${concept.repeat(2)}`;
