/**
 * The exam file that `npm run admin -- collect` leaves beside a new lesson, for a person to fill in.
 * Everything they must decide is blank, and src/exams/format.ts refuses blanks, so an unfinished
 * exam can't be published. The writer is blank too: whoever writes the questions may not be the
 * teacher who wrote the lesson.
 */
import type { PlannedLesson } from '../curriculum/catalogue';

const each = 2;
const question = `      - ask: ""
        choices: ["", "", ""]
        answer: ""
        why: ""
`;
const concept = `  - name: ""
    questions:
${question.repeat(each * 3)}`;

export const starterExam = (plan: PlannedLesson) => `# Practice exam for "${plan.title}". Fill in every "", then run \`npm test\`.
# Write it in ${plan.language === 'fil' ? 'Filipino' : 'English'}. The lesson is about: ${plan.competency.text}
#
# author   Who writes these questions: a file in src/content/contributors, without .yaml.
# aiUse    none, assisted or drafted.
# name     What the child practises. Use 2 to 4 concepts, with at least ${each * 3} questions each.
# answer   The right choice, word for word. Vary where it sits among the choices.
# why      Shown with the marks, whether the child was right or wrong.
plan: ${plan.id}
minutes: 5
each: ${each}
author: ""
aiUse: ""
review:
  status: pending
concepts:
${concept.repeat(2)}`;
