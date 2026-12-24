// Does what the site itself never can: makes an approver, or a password link for one.
// It changes the live database through your Cloudflare login (npx wrangler login).
import { execFileSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';

const liveSite = 'https://openacademy.ian-09e.workers.dev';

const help = `npm run accounts -- <command>

  approver <email> "<full name>"   Let this person approve teachers, and make their first password link
  reset-link <email>               Make a password link for someone who has a login

Options:
  --site <address>   The site's address, if it isn't ${liveSite}
  --local            Use the test database on this computer (npx wrangler dev). Add --persist-to <folder> if yours is elsewhere`;

const args = process.argv.slice(2);
const take = (name, hasValue) => {
  const at = args.indexOf(name);
  return at < 0 ? undefined : args.splice(at, hasValue ? 2 : 1).at(-1);
};
const site = take('--site', true) ?? liveSite;
const local = take('--local');
const folder = take('--persist-to', true);
const [command, typedEmail, name] = args;

class Stop extends Error {}

/** SQLite text: only a single quote needs care. */
const text = (value) => {
  if (/\p{Cc}/u.test(value)) throw new Stop('Names and emails must be plain text on one line.');
  return `'${value.replaceAll("'", "''")}'`;
};
const run = (...statements) => {
  const place = local ? ['--local', ...(folder ? ['--persist-to', folder] : [])] : ['--remote'];
  const out = execFileSync('npx', ['wrangler', 'd1', 'execute', 'openacademy', ...place, '--json', '--command', statements.join('; ')], { encoding: 'utf8', stdio: ['inherit', 'pipe', 'inherit'] });
  return JSON.parse(out).at(-1).results;
};
const readEmail = () => {
  const email = (typedEmail ?? '').trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Stop('Add the person\'s email address.');
  return email;
};

/** The same link as Better Auth makes, which keeps only a hash of it. A newer link replaces an older one. */
function makeLink(email) {
  const token = randomUUID().replaceAll('-', '');
  const identifier = createHash('sha256').update(`reset-password:${token}`).digest('base64url');
  const now = Date.now();
  const time = (ms) => text(new Date(ms).toISOString());
  const found = run(
    `DELETE FROM verification WHERE value IN (SELECT id FROM user WHERE email = ${text(email)})`,
    `INSERT INTO verification (id, identifier, value, expiresAt, createdAt, updatedAt)
     SELECT ${text(randomUUID())}, ${text(identifier)}, id, ${time(now + 3_600_000)}, ${time(now)}, ${time(now)} FROM user WHERE email = ${text(email)} RETURNING id`,
  );
  if (!found.length) throw new Stop(`No one has a login with the email ${email}.`);
  console.log(`Open this link to choose a password. It works once, for one hour. Keep it private.\n\n${new URL(`/teachers/#new-password-${token}`, site)}`);
}

const commands = {
  approver() {
    const email = readEmail();
    if (!name?.trim()) throw new Stop('Add the person\'s full name in quotes, after their email.');
    const now = text(new Date().toISOString());
    run(
      `INSERT INTO user (id, name, email, createdAt, updatedAt) VALUES (${text(randomUUID())}, ${text(name.trim())}, ${text(email)}, ${now}, ${now}) ON CONFLICT (email) DO NOTHING`,
      `INSERT INTO approvers (user_id) SELECT id FROM user WHERE email = ${text(email)} ON CONFLICT DO NOTHING`,
    );
    console.log(`${email} is an approver.`);
    makeLink(email);
  },
  'reset-link': () => makeLink(readEmail()),
};

if (!Object.hasOwn(commands, command ?? '')) {
  console.log(help);
  process.exit(command ? 1 : 0);
}
try {
  commands[command]();
} catch (error) {
  if (!(error instanceof Stop)) throw error;
  console.error(error.message);
  process.exitCode = 1;
}
