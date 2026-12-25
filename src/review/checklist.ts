/**
 * What a reviewer checks, from requirement C2 in docs/OpenLessonLibraryPH.md. Teachers read it at
 * /review-checklist/ and the AI check (./ai-check.ts) works from the same words. When you change
 * a point, change its Filipino and Cebuano translations in src/pages/review-checklist.astro too.
 */
export interface Area { name: string; mustPass?: true; points: string[] }

export const areasEn: Area[] = [
  {
    name: 'Accuracy',
    mustPass: true,
    points: [
      'Every fact, example and picture is right. If you aren\'t sure, look it up in a source you trust.',
      'You worked out every answer yourself, and the answer key agrees.',
      'Each exam question has only one right choice, and its explanation is right.',
    ],
  },
  {
    name: 'Safety',
    mustPass: true,
    points: [
      'Nothing could lead a child to get hurt. If a step needs an adult, the lesson says so.',
      'Hard topics, such as bullying or scams, never blame the child, and they say to tell an adult the child trusts.',
      'There are no names, photos or work of real learners, and no contact details.',
    ],
  },
  {
    name: 'Competency',
    points: [
      'The lesson teaches the competency shown under "About this lesson", not only the same topic. If the page says it\'s our own topic, use the aim shown there.',
      'The examples, practice and exam questions all work on that same skill.',
    ],
  },
  {
    name: 'Age fit',
    points: [
      'The words, sentences and numbers suit this grade.',
      'A child can finish in the time shown, with only the materials listed and no internet.',
      'A parent who didn\'t finish school could follow the note for adults.',
    ],
  },
  {
    name: 'Language',
    points: [
      'Spelling and grammar are correct, and the lesson keeps to one language.',
      'It sounds natural, not translated, and each instruction is clear the first time.',
      'As far as you can tell, nothing is copied from a book or website.',
    ],
  },
  {
    name: 'Cultural sensitivity',
    points: [
      'Names, places, food and money are ones that Filipino children know.',
      'Nobody is mocked or stereotyped for their region, ethnic group, religion, gender, disability or income.',
      'It doesn\'t assume that every family is the same or can buy the same things.',
    ],
  },
];
