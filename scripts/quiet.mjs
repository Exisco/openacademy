import { randomUUID } from 'node:crypto';
import { writeSync } from 'node:fs';

/**
 * GitHub obeys lines in a log that start with `::`, such as one that hides a word everywhere. A script that prints text or errors
 * from a pull request calls this first, so that until it ends such lines are only text.
 */
export function onlyText() {
  if (!process.env.GITHUB_ACTIONS) return;
  const mark = randomUUID();
  writeSync(1, `::stop-commands::${mark}\n`);
  process.on('exit', () => writeSync(1, `\n::${mark}::\n`));
}
