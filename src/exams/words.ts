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
  bonus: string;
  bonusNote: string;
  checkBonus: string;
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
  adultNote: 'Let your child finish before you talk about the answers. Paper for working out is fine. If an answer needs another look, ask your child to explain it first, then read the explanation together.',
  question: 'Question {n} of {total}',
  check: 'Before you finish',
  allAnswered: 'You answered every question. You can go back and check, or see your marks now.',
  skipped: 'These questions are still waiting for an answer. Choose one to go back to it, or see your marks now.',
  finish: 'See my marks',
  next: 'Next',
  back: 'Back',
  close: 'Close',
  marksTitle: 'Your marks',
  marks: '{n} out of {total}',
  bands: {
    all: 'Every answer is right. Excellent work.',
    most: 'Good work. Read the explanations for the other questions, then try again.',
    some: 'You have made a start. Read the explanations below, practise a little, then try again.',
  },
  right: 'Correct',
  wrong: 'Good try.',
  unanswered: 'Skipped.',
  answer: 'The answer is',
  topics: 'Marks by topic',
  bonus: 'Bonus question',
  bonusNote: 'Just for fun. Your marks stay the same.',
  checkBonus: 'Check my answer',
  lesson: 'Read the lesson',
  key: 'Answer key',
  showKey: 'Show the answers',
  noVoice: "This device needs an English voice to read the questions aloud.",
  installVoice: '',
  voiceFailed: "Reading aloud has stopped. Try again.",
};
const earlyEn: ExamWords = {
  ...plainEn,
  start: "Let's start!",
  resume: 'Keep going',
  newQuestions: 'You get new questions every time you play!',
  adultNote: 'Sit with your child and read each question aloud. Let your child point to the answer. For numbers, count with stones or bottle caps. There is no timer, so take breaks when you need them.',
  check: 'All done?',
  allAnswered: 'You answered them all!',
  skipped: 'These are still waiting for an answer. Tap one to go back.',
  marksTitle: 'You did it!',
  marks: 'You got {n} out of {total}',
  bands: {
    all: 'Wow! All of them are right!',
    most: "Great job! Let's look at the others together.",
    some: "Good try! Let's look at the answers together, then play again.",
  },
  right: 'Yes!',
  wrong: 'Good try!',
  unanswered: 'Try this one next time.',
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
  adultNote: 'Patapusin muna ang bata bago pag-usapan ang mga sagot. Kung may sagot na kailangang balikan, hayaan muna siyang magpaliwanag, saka sabay na basahin ang paliwanag.',
  question: 'Tanong {n} sa {total}',
  check: 'Bago ka matapos',
  allAnswered: 'Nasagot mo ang lahat ng tanong. Maaari kang bumalik at magsuri, o tingnan na ang iyong marka.',
  skipped: 'Naghihintay pa ng sagot ang mga tanong na ito. Pumili ng babalikan, o tingnan na ang iyong marka.',
  finish: 'Tingnan ang marka ko',
  next: 'Susunod',
  back: 'Bumalik',
  close: 'Isara',
  marksTitle: 'Ang iyong marka',
  marks: '{n} sa {total}',
  bands: {
    all: 'Tama ang lahat ng sagot mo. Napakahusay!',
    most: 'Mahusay! Basahin ang paliwanag sa iba pang tanong, saka subukin muli.',
    some: 'Magandang simula. Basahin ang mga paliwanag, magsanay pa, saka subukin muli.',
  },
  right: 'Tama',
  wrong: 'Mabuti at sinubukan mo.',
  unanswered: 'Nilaktawan.',
  answer: 'Ang sagot ay',
  topics: 'Marka sa bawat paksa',
  bonus: 'Dagdag na tanong',
  bonusNote: 'Para lang sa saya. Hindi magbabago ang iyong marka.',
  checkBonus: 'Tingnan ang sagot ko',
  lesson: 'Basahin ang aralin',
  key: 'Mga sagot',
  showKey: 'Ipakita ang mga sagot',
  noVoice: 'Kailangan ng device na ito ng boses na Filipino para mabasa nang malakas ang mga tanong.',
  installVoice: 'Kung Ingles ang boses na naririnig mo, kailangang i-install ang boses na Filipino sa settings ng telepono.',
  voiceFailed: 'Huminto ang pagbasa nang malakas. Subukan ulit.',
};
const earlyFil: ExamWords = {
  ...plainFil,
  start: 'Simulan natin!',
  resume: 'Ituloy natin',
  newQuestions: 'May bagong mga tanong sa bawat ulit!',
  adultNote: 'Tabihan ang bata at basahin nang malakas ang bawat tanong. Hayaan siyang ituro ang sagot. Walang orasan, kaya magpahinga kung kailangan.',
  check: 'Tapos na ba?',
  allAnswered: 'Nasagot mo ang lahat!',
  skipped: 'Naghihintay pa ng sagot ang mga ito. Pumili ng babalikan.',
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
