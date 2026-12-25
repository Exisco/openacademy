/** What someone reads in a lesson or exam file: all of it but who reviewed it and the links to its videos. */
const details = (text: string) =>
  text.replace(/^(youtube|short):.*\n/gm, '').replace(/^review:\n(?:[ \t]+.*\n)+/m, '');
/** A lesson is Markdown with its details on top. An exam is details all the way down. */
export const textToRead = (file: string) =>
  file.startsWith('---\n') ? file.replace(/^---\n[\s\S]*?\n---\n/, details) : details(file);
