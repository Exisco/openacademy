/** Sends the site's emails through Resend (resend.com), which then knows who they went to: /privacy/ says so. */
import type { Env } from './worker';

export interface Email {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

const isThisComputer = (origin: string) => ['localhost', '127.0.0.1'].includes(new URL(origin).hostname);

/** Without this nobody could log in, so the teacher area stays closed. */
export const canSendEmail = ({ RESEND_API_KEY }: Env, origin: string) => Boolean(RESEND_API_KEY) || isThisComputer(origin);

export async function sendEmail({ RESEND_API_KEY, EMAIL_FROM }: Env, email: Email) {
  if (!RESEND_API_KEY) {
    // Only on your own computer (canSendEmail). It shows in the window that runs `wrangler dev`.
    console.log(`\nEmail to ${email.to}\n${email.subject}\n\n${email.text}\n`);
    return;
  }
  const answer = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    // Resend refuses a request that doesn't name its program.
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json', 'User-Agent': 'openacademy' },
    body: JSON.stringify({ from: EMAIL_FROM, to: [email.to], subject: email.subject, text: email.text, html: email.html }),
  });
  // Its explanation can repeat the address, so only the number is kept.
  if (!answer.ok) throw new Error(`Resend answered ${answer.status}`);
}
