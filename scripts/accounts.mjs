// Does what the site itself never can: makes an approver, or a login link when email doesn't work.
// It changes the live database through your Cloudflare login (npx wrangler login).
import { createHash, randomUUID } from 'node:crypto';
import { databaseHelp, readEmail, run, start, Stop, take, text } from './database.mjs';

const liveSite = 'https://openacademy.ian-09e.workers.dev';

const help = `npm run accounts -- <command>

  approver <email> "<full name>"   Let this person approve teachers, and make a login link for them
  login-link <email>               Make a login link for someone who has an account, if our emails don't reach them

Options:
  --site <address>   The site's address, if it isn't ${liveSite}
${databaseHelp}`;

const site = take('--site', true) ?? liveSite;

/** The same record as Better Auth makes for a login link, which keeps only a hash of it. */
function makeLink(email) {
  const token = randomUUID().replaceAll('-', '');
  const identifier = `magic-link:${createHash('sha256').update(token).digest('base64url')}`;
  const now = Date.now();
  const time = (ms) => text(new Date(ms).toISOString());
  const value = JSON.stringify({ type: 'magic-link', email });
  const found = run(
    `INSERT INTO verification (id, identifier, value, expiresAt, createdAt, updatedAt)
     SELECT ${text(randomUUID())}, ${text(identifier)}, ${text(value)}, ${time(now + 3_600_000)}, ${time(now)}, ${time(now)} FROM user WHERE email = ${text(email)} RETURNING id`,
  );
  if (!found.length) throw new Stop(`No one has an account with the email ${email}.`);
  console.log(`Open this link to log in. It works once, for one hour. Keep it private.\n\n${new URL(`/teachers/#enter-${token}`, site)}`);
}

const commands = {
  approver(typedEmail, name) {
    const email = readEmail(typedEmail);
    if (!name?.trim() || /\p{Cc}/u.test(name)) throw new Stop('Add the person\'s full name in quotes, after their email.');
    const now = text(new Date().toISOString());
    run(
      `INSERT INTO user (id, name, email, createdAt, updatedAt) VALUES (${text(randomUUID())}, ${text(name.trim())}, ${text(email)}, ${now}, ${now}) ON CONFLICT (email) DO NOTHING`,
      `INSERT INTO approvers (user_id) SELECT id FROM user WHERE email = ${text(email)} ON CONFLICT DO NOTHING`,
    );
    console.log(`${email} is an approver.`);
    makeLink(email);
  },
  'login-link': (typedEmail) => makeLink(readEmail(typedEmail)),
};

start(commands, help);
