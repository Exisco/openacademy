/** Deletes what /privacy/ promises not to keep. Runs once a day (wrangler.jsonc). */
import { inviteDays, requestDays } from '../teachers/backend/types';
import type { Env } from './worker';

const day = 86_400_000;

export async function cleanUp({ DB }: Env, now = Date.now()) {
  const today = new Date(now).toISOString();
  await DB.batch([
    // A day early, because this runs only once a day.
    DB.prepare('DELETE FROM requests WHERE asked_at < ?').bind(now - (requestDays - 1) * day),
    DB.prepare('DELETE FROM invites WHERE coalesce(used_at, expires_at) < ?').bind(now - (inviteDays - 1) * day),
    DB.prepare('DELETE FROM tries WHERE ends_at < ?').bind(now),
    DB.prepare('DELETE FROM session WHERE expiresAt < ?').bind(today),
    DB.prepare('DELETE FROM verification WHERE expiresAt < ?').bind(today),
  ]);
}
