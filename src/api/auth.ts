/** Passwords and logins, by the Better Auth library. src/api/teachers.ts decides which parts of it anyone can reach. */
import { betterAuth } from 'better-auth';
import type { Env } from './worker';

/** The browser sends the login cookie only to these addresses, so never with a lesson page or a count. */
export const teacherApi = '/api/teachers/';

export const createAuth = ({ DB, BETTER_AUTH_SECRET }: Env, origin: string, onResetToken: (token: string) => void = () => {}) =>
  betterAuth({
    database: DB,
    secret: BETTER_AUTH_SECRET,
    baseURL: origin,
    emailAndPassword: {
      enabled: true,
      // An account needs an approved invitation, so the library must never make one by itself.
      disableSignUp: true,
      minPasswordLength: 8,
      resetPasswordTokenExpiresIn: 60 * 60,
      revokeSessionsOnPasswordReset: true,
      // The site can't send email yet. An approver sends the link: see makeResetLink in teachers.ts.
      sendResetPassword: async ({ token }) => onResetToken(token),
      onPasswordReset: async ({ user }) => {
        await DB.batch([
          DB.prepare('DELETE FROM reset_requests WHERE user_id = ?').bind(user.id),
          DB.prepare('DELETE FROM verification WHERE value = ?').bind(user.id),
        ]);
      },
    },
    // Someone who sees the database can't use the links in it.
    verification: { storeIdentifier: 'hashed' },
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
