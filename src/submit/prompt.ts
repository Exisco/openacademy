/**
 * The message that a teacher pastes into any AI assistant. It starts a conversation about their class, and ends in
 * the document that src/submit/document.ts reads. Keep the two in step: tests/submit.test.ts checks its example.
 */
import { getSubject } from '../curriculum/catalogue.ts';
import { getLevel, type Language } from '../curriculum/levels.ts';
import { perLevel } from '../exams/drawing.ts';
import { exampleWord, fewestExamples, mathematicsSteps } from '../lessons/checks.ts';
import { objectsDrawn, shapeNames } from '../lessons/pictures.ts';
import { examHeading, version } from './document.ts';
import type { Slot } from './slots.ts';

const languages: Record<Language, string> = { en: 'English, with American spelling', fil: 'Filipino' };

/** A small model of the document. Its facts are left as blanks, so that no AI copies them into a lesson. */
const example = ({ code, title }: Pick<Slot, 'code' | 'title'>, subject: string, language: Language) => {
  const word = exampleWord(language);
  const explanation = subject === 'mathematics' ? mathematicsSteps.map((step) => `### ${step}\n\n...`).join('\n\n') : '...';
  return `---
openacademy: ${version}
lesson: ${code}
title: ${title ?? 'A short title for children'}
minutes: 20
materials: Paper and pencil
---

## Objective

...

## Prior knowledge

...

## Explanation

${explanation}

## Worked examples

### ${word} 1

...

### ${word} 2

...

## Practice

1. ...

## Self-check

1. ...

## Answer key

**Practice**

1. ...

**Self-check**

1. ...

## Note for the parent or facilitator

...

## ${examHeading}

### Skill 1: name of the skill

#### Question 1 (easy)

The question?

- [ ] a wrong choice
- [x] the right choice
- [ ] a wrong choice

Why: one short sentence that explains the right answer.

#### Question 2 (hard)

...`;
};

const youngPictures = `- [picture: count mango 5] draws 5 mangoes. Also: groups egg 3 2 (groups of 3 and 2), takeaway fish 6 2 (6 fish, 2 crossed out), words house sun (one of each)
  Things you can draw: ${objectsDrawn.join(', ')}. At most 20 of a thing.`;
const mathPictures = `- [picture: row 5 3] draws 5 shaded and 3 white boxes
- [picture: bar 18 ? = 52] draws one bar in parts with the whole under it. Write ? for the number to find
- [picture: compare Ana 45 Ben 28 = ?] draws two bars and the difference, the bigger one first
- [picture: jumps 5 30] draws jumps of 5 up to 30 on a number line, at most 10 jumps
- [picture: tiles 3 4] draws 3 rows of 4 squares, at most 10 by 10
- [picture: grid 10 6 A:1,1/3,1/1,4 B:6,1/8,1/6,4] draws shapes on a grid 10 squares wide and 6 high, from 4 by 4 to 14 by 12. Always draw a shape A, and use each letter from A to E once at most. Give the corners in order around the shape, each as squares from the left, squares from the bottom. line:5,0/5,6 adds a dashed mirror line, and dot:5,3 a turning point
- [picture: clock 3:30], [picture: chart 1 50] (a number chart within 1 to 100), [picture: coins 10 5 1] (peso coins 1, 5, 10 and 20, at most 6)
- [picture: angles 90 45], [picture: shapes triangle square]. Shapes: ${shapeNames.join(', ')}
- [picture: protractor 60] draws a protractor on an angle that opens from the right, so the child reads the inner numbers. [picture: protractor 60 left] opens from the left, and the child reads the outer ones. From 5 to 175 degrees, in fives
- [picture: pictograph sun 3 cloud 2] draws a pictograph of 2 to 5 rows, at most 10 in a row`;

export function promptFor({ code, level: grade, subject: id, language, title, text }: Pick<Slot, 'code' | 'level' | 'subject' | 'language' | 'title' | 'text'>): string {
  const level = getLevel(grade);
  const subject = getSubject(id);
  const word = exampleWord(language);
  const mathematics = id === 'mathematics';
  return `I am a teacher in the Philippines. Help me write one free lesson and its practice exam for Mulat, a library that children use on a phone or on paper, often alone or with a parent. Talk it through with me first. Write the finished document only at the end.

# The lesson

- Grade: ${level.name}, ${level.ages.toLowerCase()}
- Subject: ${subject.officialName ?? subject.name}
- The child reads it in: ${languages[language]}
- Lesson code: ${code}${title ? `\n- Title: ${title}` : ''}
- It must teach: ${text}

# How we work together

Talk with me in the language I use. Keep your messages short.

1. Ask me these, one at a time: what my pupils find hard about this, which people, places or things from their lives could be in the lesson, and whether I have a lesson plan or activity of my own to build on. If the skill above is too broad for one lesson of 10 to 30 minutes, also ask which part to teach.
2. Suggest a plan in a few lines: the one idea or story, the examples from easy to hard, and the 2 or 3 skills for the exam. Wait for my answer.
3. Write the lesson and show it to me. Change what I ask for.
4. Do the same with the practice exam.
5. When I say "finish", check every rule below, work out every answer again, and give me the final document.

Tell me when you aren't sure of a fact. I check everything before I send it.

# Rules for the lesson

- Teach only the skill above. Use words and sentences that suit ${level.name}.
- Start with something the child can hold, do or look at, using things that most homes have. Then a picture, then words${mathematics ? ' and numbers' : ''}.
- Write new text. Never copy from a textbook, a website or a modern story.
- Use Filipino names, places and food. Treat every family, region, religion and ability with respect.
- Never use a real child's name, a school, a web link, an email or a phone number.
- Say when an adult must help. Keep the child safe.
- Say what the child can do. Treat a mistake as something to look at together.
- At least ${fewestExamples} worked examples, from simple to hard, under "### ${word} 1", "### ${word} 2" and so on. Each must make sense alone. In the last one, find and correct a mistake, if that suits the lesson.${mathematics ? `
- The explanation has three steps, under the headings ${mathematicsSteps.map((s) => `"### ${s}"`).join(', ')}. First the child moves, folds or measures real things, such as bottle caps. Then they draw the same story. Then they write it with numbers. Tell one story through all three.` : ''}
- The practice and the self-check use other numbers, words and stories than the examples. The answer key answers every one of them.
- End the self-check with what to do next: go on if every answer is right, or go back and try again.
- In the note for the parent or facilitator, say how to help and what is often hard.${language === 'fil' ? '\n- Write the way a Filipino teacher speaks to children, not as a translation from English.' : ''}

# Rules for the practice exam

- Test 2 or 3 skills from this lesson. For each skill, write ${perLevel} easy and ${perLevel} hard questions.
- Easy: one step, straight from the lesson. Hard: more steps, bigger numbers or a new situation, still inside the lesson.
- Every question has 3 choices, and only one can be right. Never use "all of the above", and never name a choice by its letter or place, because the site mixes them.
- The questions don't repeat the lesson's examples or practice, and make sense without seeing the lesson.
- After every question, "Why:" explains the right answer in one or two short sentences.

# Pictures

You can't add images. The site draws a few pictures from one line of text, alone on its line. Use them only where they help, only these, and exactly as written:

${mathematics || level.reading === 'early' ? youngPictures : `- [picture: words house sun] draws one of each. Things you can draw: ${objectsDrawn.join(', ')}`}${mathematics ? `\n${mathPictures}` : ''}${id === 'science' ? '\n- [picture: plant] draws a plant with its parts named, and [picture: plant letters] has letters in place of the names\n- [picture: grow 4 9 15] draws a plant at 2 to 4 heights in centimeters, from 2 to 20' : ''}${language === 'fil' ? '\n- [picture: boxes ba-hay] draws one box for each syllable' : ''}

# The final document

- Put all of it in one code block, so that I can copy it with one tap. Use no other code block inside it.
- If it is too long for one message, stop before "## ${examHeading}" and give me the rest in a second code block.
- Leave nothing out and write no "...". Those only show where your text goes.
- Keep the details at the top and every heading that starts with "##" exactly as they are here${language === 'fil' ? ', in English. The site shows them to the child in Filipino. Also keep "Skill", "Question", "(easy)", "(hard)" and "Why:" in English' : ''}.
- Mark the right choice with [x] and the others with [ ].

${example({ code, title }, id, language)}

Now begin. Greet me in one line and ask your first question.
`;
}
