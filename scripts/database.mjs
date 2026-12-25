// Lets the owner's commands use the live database, through your Cloudflare login (npx wrangler login).
import { execFileSync } from 'node:child_process';

export const databaseHelp = `  --local            Use the test database on this computer (npx wrangler dev). Add --persist-to <folder> if yours is elsewhere`;

/** An error whose message is written for the person at the keyboard. */
export class Stop extends Error {}

const args = process.argv.slice(2);
/** Takes an option out of what was typed. */
export const take = (name, hasValue) => {
  const at = args.indexOf(name);
  return at < 0 ? undefined : args.splice(at, hasValue ? 2 : 1).at(-1);
};
const local = take('--local');
const folder = take('--persist-to', true);

/** SQLite text: only a single quote needs care. */
export const text = (value) => {
  if (value.includes('\0')) throw new Stop('That text has a character that can\'t be saved.');
  return `'${value.replaceAll("'", "''")}'`;
};

/** Runs them together, and gives the rows of the last one. */
export function run(...statements) {
  const place = local ? ['--local', ...(folder ? ['--persist-to', folder] : [])] : ['--remote'];
  const out = execFileSync('npx', ['wrangler', 'd1', 'execute', 'openacademy', ...place, '--json', '--command', statements.join('; ')], {
    cwd: new URL('..', import.meta.url), encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['inherit', 'pipe', 'inherit'],
  });
  return JSON.parse(out).at(-1).results;
}

export const readEmail = (typed) => {
  const email = (typed ?? '').trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Stop('Add the person\'s email address.');
  return email;
};

/** Runs the command that was typed, or shows the help. */
export function start(commands, help) {
  const [command, ...rest] = args;
  if (!Object.hasOwn(commands, command ?? '')) {
    console.log(help);
    process.exit(command ? 1 : 0);
  }
  try {
    commands[command](...rest);
  } catch (error) {
    if (!(error instanceof Stop)) throw error;
    console.error(error.message);
    process.exitCode = 1;
  }
}
