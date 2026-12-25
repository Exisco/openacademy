/** Logins without passwords, by the Better Auth library. src/api/teachers.ts decides which parts of it anyone can reach. */
import { betterAuth } from 'better-auth';
import { magicLink } from 'better-auth/plugins/magic-link';
import type { Env } from './worker';

/** The browser sends the login cookie only to these addresses, so never with a lesson page or a count. */
export const teacherApi = '/api/teachers/';
export const linkMinutes = 15;

export const createAuth = ({ DB, BETTER_AUTH_SECRET }: Env, origin: string, onLink: (token: string) => void = () => {}) =>
  betterAuth({
    database: DB,
    secret: BETTER_AUTH_SECRET,
    baseURL: origin,
    plugins: [
      magicLink({
        // An account needs an approved invitation, so the library must never make one by itself.
        disableSignUp: true,
        expiresIn: linkMinutes * 60,
        // Someone who sees the database can't use the links in it.
        storeToken: 'hashed',
        sendMagicLink: ({ token }) => onLink(token),
      }),
    ],
    advanced: {
      cookiePrefix: 'openacademy',
      useSecureCookies: true,
      defaultCookieAttributes: { httpOnly: true, sameSite: 'lax', path: teacherApi },
      ipAddress: { disableIpTracking: true },
    },
    // Its messages can hold email addresses.
    logger: { disabled: true },
    telemetry: { enabled: false },
  });
