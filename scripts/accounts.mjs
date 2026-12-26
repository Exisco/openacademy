// Does what the site itself never can: makes an approver, makes a login link when email doesn't work, or closes an account.
// It changes the live database through your Cloudflare login (npx wrangler login).
import { createHash, randomUUID } from 'node:crypto';
import { siteAddress } from '../src/config/address.ts';
import { databaseHelp, readEmail, run, start, Stop, take, text } from './database.mjs';

const help = `npm run accounts -- <command>

  approver <email> "<full name>"   Let this person approve teachers, and make a login link for them
  login-link <email>               Make a login link for someone who has an account, if our emails don't reach them
  close <email>                    Show what we keep about someone. Add --yes to delete it all

Options:
  --site <address>   The site's address, if it isn't ${siteAddress}
${databaseHelp}`;

const site = take('--site', true) ?? siteAddress;
const sure = take('--yes');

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
  /** /privacy/ promises this to anyone who asks, also to someone who only asked for an invitation. */
  close(typedEmail) {
    const email = readEmail(typedEmail);
    const theirs = `email = ${text(email)}`;
    const drafts = `FROM drafts JOIN user ON user.id = user_id WHERE ${theirs}`;
    const [kept] = run(
      `SELECT (SELECT name FROM user WHERE ${theirs}) AS name,
        EXISTS (SELECT 1 FROM approvers JOIN user ON user.id = user_id WHERE ${theirs}) AS approver,
        (SELECT count(*) ${drafts}) AS drafts, (SELECT count(*) ${drafts} AND drafts.status = 'submitted') AS sent,
        (SELECT count(*) FROM requests WHERE ${theirs}) AS requests, (SELECT count(*) FROM invites WHERE ${theirs}) AS invites`,
    );
    const { name, approver, drafts: lessons, sent, requests, invites } = kept;
    if (name === null && !requests && !invites) throw new Stop(`We keep nothing under the email ${email}.`);
    const found = [
      name === null ? 'no account' : `${approver ? 'an approver' : 'an'} account named ${name}`,
      `${lessons} unfinished or sent lessons, ${sent} of them waiting for review`,
      `${requests} requests to join`,
      `${invites} invitation codes`,
    ];
    console.log(`${email} has:\n- ${found.join('\n- ')}\n`);
    if (!sure) {
      console.log('Nothing is deleted yet. To delete all of it for good, run this again with --yes at the end.');
      return;
    }
    // Logins, roles, used codes and drafts go with the account (ON DELETE CASCADE).
    run(
      `DELETE FROM requests WHERE ${theirs}`,
      `DELETE FROM invites WHERE ${theirs}`,
      `DELETE FROM verification WHERE json_extract(value, '$.email') = ${text(email)}`,
      `DELETE FROM user WHERE ${theirs}`,
    );
    console.log('Deleted. Cloudflare\'s recovery copies still hold it for up to 30 days. Published lessons stay: if they want their public name removed, change it in src/content/contributors.');
  },
};

start(commands, help);
