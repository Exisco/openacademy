/** The parts of reading aloud that need no browser, so they can be tested. */
import type { Language } from '../curriculum/levels';

type Voice = Pick<SpeechSynthesisVoice, 'lang' | 'name'>;

// Browsers write the same language as fil-PH, fil_PH, tl-PH or fil-PH-f000.
const languageCodes: Record<Language, RegExp> = { en: /^(en|eng)\b/, fil: /^(fil|tl|tgl)\b/ };

const tag = (lang: string) => lang.toLowerCase().replaceAll('_', '-');

/**
 * The best voice for a lesson, or none. Apple lists joke voices beside real ones and
 * calls them all "default", so known good names count for more than that flag.
 */
export function chooseVoice<V extends Voice>(voices: V[], language: Language): V | undefined {
  const score = ({ lang, name }: V) =>
    (/-ph\b/.test(tag(lang)) ? 4 : /-(us|usa)\b/.test(tag(lang)) ? 2 : 0) + (/natural/i.test(name) ? 3 : /samantha|google|english|filipino/i.test(name) ? 2 : 0);
  return voices.filter((v) => languageCodes[language].test(tag(v.lang))).sort((a, b) => score(b) - score(a))[0];
}

const said: Record<Language, [RegExp, string][]> = {
  en: [
    [/_{2,}/g, 'blank'],
    [/(\d)\s:\s(?=\d|blank)/g, '$1 to '],
    [/\s×\s/g, ' times '],
    [/\s÷\s/g, ' divided by '],
    [/\s−\s/g, ' minus '],
    [/\s\+\s/g, ' plus '],
    [/\s=\s/g, ' equals '],
  ],
  fil: [[/_{2,}/g, 'patlang']],
};

/** Words as they should be said, in short pieces: Chrome goes silent after about 14 seconds of one piece. */
export function speechChunks(text: string, language: Language, limit = 120): string[] {
  const spoken = said[language].reduce((t, [pattern, words]) => t.replace(pattern, words), text);
  const chunks: string[] = [];
  for (const line of spoken.split('\n')) {
    let chunk = '';
    for (const sentence of line.trim().split(/(?<=[.!?]["”]?)\s+(?=\p{Lu}|\d)/u)) {
      if (chunk && chunk.length + sentence.length > limit) {
        chunks.push(chunk);
        chunk = '';
      }
      chunk = chunk ? `${chunk} ${sentence}` : sentence;
    }
    if (chunk) chunks.push(chunk);
  }
  return chunks;
}
