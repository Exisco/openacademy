/** What an exam says to the child, by reading style and language. {n} and {total} are filled in later. */
import type { Language, ReadingStyle } from '../curriculum/levels';
import type { Band } from './marking';

export interface ExamWords {
  start: string;
  resume: string;
  again: string;
  /** Shown while practising one concept. {concept} is its name. */
  practising: string;
  more: string;
  whole: string;
  newQuestions: string;
  adultNote: string;
  question: string;
  check: string;
  allAnswered: string;
  skipped: string;
  finish: string;
  next: string;
  back: string;
  close: string;
  marksTitle: string;
  marks: string;
  bands: Record<Band, string>;
  right: string;
  wrong: string;
  unanswered: string;
  answer: string;
  topics: string;
  lesson: string;
  key: string;
  showKey: string;
  noVoice: string;
  installVoice: string;
  voiceFailed: string;
}

const plainEn: ExamWords = {
  start: 'Start the exam',
  resume: 'Continue the exam',
  again: 'Try again',
  practising: 'Practice: {concept}',
  more: 'Practise more',
  whole: 'Take the whole exam',
  newQuestions: 'Each time you try, you get a new mix of questions.',
  adultNote: 'Let your child finish before you talk about the answers. Paper for working out is fine. If an answer is wrong, ask your child to explain it first, then read the explanation together.',
  question: 'Question {n} of {total}',
  check: 'Before you finish',
  allAnswered: 'You answered every question. You can go back and check, or see your marks now.',
  skipped: 'You have not answered these questions yet. Choose one to go back to it, or see your marks now.',
  finish: 'See my marks',
  next: 'Next',
  back: 'Back',
  close: 'Close',
  marksTitle: 'Your marks',
  marks: '{n} out of {total}',
  bands: {
    all: 'Every answer is right. Excellent work.',
    most: 'Good work. Read the explanations for the ones you missed, then try again.',
    some: 'You have made a start. Read the explanations below, practise a little, then try again.',
  },
  right: 'Correct',
  wrong: 'Not quite.',
  unanswered: 'Not answered.',
  answer: 'The answer is',
  topics: 'Marks by topic',
  lesson: 'Read the lesson',
  key: 'Answer key',
  showKey: 'Show the answers',
  noVoice: "This device has no English voice, so it can't read the questions aloud.",
  installVoice: '',
  voiceFailed: "We can't read the question aloud right now. Try again.",
};
const earlyEn: ExamWords = {
  ...plainEn,
  start: "Let's start!",
  resume: 'Keep going',
  newQuestions: 'You get new questions every time you play!',
  adultNote: 'Sit with your child and read each question aloud. Let your child point to the answer. For numbers, count with stones or bottle caps. There is no timer, so take breaks when you need them.',
  check: 'All done?',
  allAnswered: 'You answered them all!',
  skipped: 'You have not answered these yet. Tap one to go back.',
  marksTitle: 'You did it!',
  marks: 'You got {n} out of {total}',
  bands: {
    all: 'Wow! All of them are right!',
    most: "Great job! Let's look at the others together.",
    some: "Good try! Let's look at the answers together, then play again.",
  },
  right: 'Yes!',
  wrong: 'Not yet.',
  unanswered: 'No answer yet.',
  topics: 'What you practised',
};
const plainFil: ExamWords = {
  start: 'Simulan ang pagsusulit',
  resume: 'Ituloy ang pagsusulit',
  again: 'Subukin muli',
  practising: 'Pagsasanay: {concept}',
  more: 'Magsanay pa',
  whole: 'Kunin ang buong pagsusulit',
  newQuestions: 'May bagong halo ng mga tanong sa bawat pagsubok.',
  adultNote: 'Patapusin muna ang bata bago pag-usapan ang mga sagot. Kung may maling sagot, hayaan muna siyang magpaliwanag, saka sabay na basahin ang paliwanag.',
  question: 'Tanong {n} sa {total}',
  check: 'Bago ka matapos',
  allAnswered: 'Nasagot mo ang lahat ng tanong. Maaari kang bumalik at magsuri, o tingnan na ang iyong marka.',
  skipped: 'Hindi mo pa nasasagot ang mga tanong na ito. Pumili ng babalikan, o tingnan na ang iyong marka.',
  finish: 'Tingnan ang marka ko',
  next: 'Susunod',
  back: 'Bumalik',
  close: 'Isara',
  marksTitle: 'Ang iyong marka',
  marks: '{n} sa {total}',
  bands: {
    all: 'Tama ang lahat ng sagot mo. Napakahusay!',
    most: 'Mahusay! Basahin ang paliwanag sa mga hindi mo nakuha, saka subukin muli.',
    some: 'Magandang simula. Basahin ang mga paliwanag, magsanay pa, saka subukin muli.',
  },
  right: 'Tama',
  wrong: 'Hindi pa tama.',
  unanswered: 'Walang sagot.',
  answer: 'Ang sagot ay',
  topics: 'Marka sa bawat paksa',
  lesson: 'Basahin ang aralin',
  key: 'Mga sagot',
  showKey: 'Ipakita ang mga sagot',
  noVoice: 'Walang boses na Filipino ang device na ito, kaya hindi nito mababasa nang malakas ang mga tanong.',
  installVoice: 'Kung Ingles ang boses na naririnig mo, kailangang i-install ang boses na Filipino sa settings ng telepono.',
  voiceFailed: 'Hindi mabasa nang malakas ang tanong ngayon. Subukan ulit.',
};
const earlyFil: ExamWords = {
  ...plainFil,
  start: 'Simulan natin!',
  resume: 'Ituloy natin',
  newQuestions: 'May bagong mga tanong sa bawat ulit!',
  adultNote: 'Tabihan ang bata at basahin nang malakas ang bawat tanong. Hayaan siyang ituro ang sagot. Walang orasan, kaya magpahinga kung kailangan.',
  check: 'Tapos na ba?',
  allAnswered: 'Nasagot mo ang lahat!',
  skipped: 'Hindi mo pa nasasagot ang mga ito. Pumili ng babalikan.',
  marksTitle: 'Nagawa mo!',
  marks: 'Nakakuha ka ng {n} sa {total}',
  bands: {
    all: 'Ang galing! Tama ang lahat!',
    most: 'Magaling! Tingnan natin ang iba.',
    some: 'Mabuti at sinubukan mo! Tingnan natin ang mga sagot, saka ulitin.',
  },
  topics: 'Mga pinagsanayan mo',
};

export function wordsFor(reading: ReadingStyle, language: Language): ExamWords {
  if (language === 'fil') return reading === 'early' ? earlyFil : plainFil;
  return reading === 'early' ? earlyEn : plainEn;
}
