/**
 * Posts a lesson's Short on our Facebook Page as a Reel, for `npm run facebook` (scripts/facebook.mjs). It uses Meta's own API:
 * https://developers.facebook.com/documentation/video-api/guides/reels-publishing
 */
import { getPlannedLesson, getSubject } from '../curriculum/catalogue.ts';
import { getLevel } from '../curriculum/levels.ts';
import { philippineTime, Stop } from './video-upload.ts';

type Fetch = typeof fetch;

/** Our Page, as its address names it. Reels go nowhere else. */
export const pageName = 'mulatacademy';
export const pageAddress = `https://www.facebook.com/${pageName}/`;

/** What the sign-in must allow: see our Pages, read them, post on them, and comment on our own posts after reading which comments are there. */
export const permissions = ['pages_show_list', 'pages_read_engagement', 'pages_manage_posts', 'pages_manage_engagement', 'pages_read_user_content'];

const graph = 'https://graph.facebook.com/v26.0';
const uploads = 'https://rupload.facebook.com/video-upload/v26.0';

export interface Page { id: string; name: string; token: string }

export async function ask(get: Fetch, path: string, token: string, body?: Record<string, string> | FormData) {
  const answer = await get(path.startsWith('https:') ? path : `${graph}/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: body instanceof FormData ? body : body && new URLSearchParams(body),
  });
  const reply = await answer.json().catch(() => ({}));
  if (answer.ok && !reply.error) return reply;
  // 190 is a sign-in that ended, 10 and 200 to 299 a missing permission.
  const { code, message } = reply.error ?? {};
  if (code === 190) throw new Stop('Facebook no longer accepts the saved sign-in. Run: npm run facebook -- login');
  if (code === 10 || (code >= 200 && code < 300)) throw new Stop(`Facebook says that a permission is missing: ${message}\nSign in again with ${permissions.join(', ')}: npm run facebook -- login`);
  throw new Stop(`Facebook refused: ${message ?? answer.status}`);
}

/**
 * Turns the short sign-in from Meta's Graph API Explorer into a lasting one for our Page alone.
 * The app's secret is needed only here, so it isn't kept.
 */
export async function signInToPage(app: { id: string; secret: string }, shortToken: string, get: Fetch = fetch): Promise<Page> {
  const { access_token: user } = await ask(get, 'oauth/access_token', '', {
    grant_type: 'fb_exchange_token', client_id: app.id, client_secret: app.secret, fb_exchange_token: shortToken,
  });
  if (!user) throw new Stop('Facebook gave no lasting sign-in. Try again with a new token.');
  const { data = [] } = await ask(get, 'me/accounts?fields=id,name,username,tasks,access_token&limit=100', user);
  const page = data.find(({ username }: { username?: string }) => username?.toLowerCase() === pageName);
  if (!page) throw new Stop(`This sign-in doesn't include ${pageAddress}. Make a new token, and tick that Page when Facebook asks which ones to use.`);
  if (!page.tasks?.includes('CREATE_CONTENT') || !page.access_token) throw new Stop(`This account can't post on ${pageAddress}. Sign in with one that has full control of the Page.`);
  return { id: page.id, name: page.name, token: page.access_token };
}

/**
 * The words under the Reel. They hold no link, because Meta limits how many posts with links a Page gets each month:
 * https://www.facebook.com/help/1929252614431792
 */
export function describeReel(planId: string, objective: string): string {
  const plan = getPlannedLesson(planId);
  return `${plan.title} | ${getLevel(plan.level).name} ${getSubject(plan.subject).name}\n\n${objective.replace(/[*_`]/g, '').trim()}`;
}

/** Stops for a video that Facebook wouldn't take as a Reel. */
export function checkReel(width: number, height: number, seconds: number): void {
  if (width * 16 !== height * 9 || width < 540) throw new Stop(`A Reel is upright, 1080 by 1920, and this video is ${width} by ${height}.`);
  if (seconds < 3 || seconds > 90) throw new Stop(`A Reel lasts 3 to 90 seconds, and this video lasts ${Math.round(seconds)}.`);
}

/** Facebook holds a Reel for 10 minutes to 29 days. A few minutes more leave time for the upload. */
export function checkReelTime(at: Date, now = new Date()): void {
  const minutes = (at.getTime() - now.getTime()) / 60_000;
  if (minutes < 15) throw new Stop('Facebook needs at least 15 minutes before a set time. Pick a later one, or leave out --at to post now.');
  if (minutes > 29 * 24 * 60) throw new Stop('Facebook holds a Reel for 29 days at most. Post this one nearer its time.');
}

/** Sends the Reel, and posts it now or has Facebook post it at that time. Nobody sees it before the last step. */
export async function postReel(video: Uint8Array<ArrayBuffer>, description: string, page: Page, at?: Date, get: Fetch = fetch): Promise<string> {
  const { video_id: id } = await ask(get, `${page.id}/video_reels`, page.token, { upload_phase: 'start' });
  if (!id) throw new Stop('Facebook didn\'t start the upload. Nothing was posted.');
  let sent: Response | undefined;
  try {
    sent = await get(`${uploads}/${id}`, {
      method: 'POST',
      headers: { Authorization: `OAuth ${page.token}`, offset: '0', file_size: String(video.length), 'Content-Type': 'application/octet-stream' },
      body: video,
    });
  } catch {
    // Reported below.
  }
  if (!sent?.ok || (await sent.json().catch(() => ({}))).success !== true) throw new Stop('The video didn\'t reach Facebook. Nothing was posted, so you can run this again.');
  try {
    const { success } = await ask(get, `${page.id}/video_reels`, page.token, {
      upload_phase: 'finish', video_id: id, description,
      // Meta asks for this label on a voice that a computer speaks and that sounds real.
      is_ai_generated: 'true',
      ...(at ? { video_state: 'SCHEDULED', scheduled_publish_time: String(at.getTime() / 1000) } : { video_state: 'PUBLISHED' }),
    });
    if (success !== true) throw new Stop('Facebook didn\'t confirm the post.');
  } catch (error) {
    // Trying again blindly could post it twice.
    throw new Stop(`${error instanceof Stop ? error.message : 'The connection broke at the last step.'}\nLook at the Page's posts and scheduled posts in Meta Business Suite before you try again.`);
  }
  return id;
}

/** Changes the words under a Reel that Facebook already has, posted or scheduled. */
export async function rewordReel(id: string, description: string, page: Page, get: Fetch = fetch): Promise<void> {
  const { success } = await ask(get, id, page.token, { description });
  if (success !== true) throw new Stop('Facebook didn\'t confirm the new words. Look at the Reel before you try again.');
}

/** Makes sure that the sign-in still works, and gives the Page's name. */
export async function checkPage(page: Page, get: Fetch = fetch): Promise<string> {
  return (await ask(get, `${page.id}?fields=name`, page.token)).name;
}

/** The permissions that the sign-in lacks. */
export async function missingPermissions(page: Page, get: Fetch = fetch): Promise<string[]> {
  const { data } = await ask(get, 'debug_token', page.token, { input_token: page.token, method: 'get' });
  if (!data?.scopes) throw new Stop("Facebook didn't say what the sign-in allows.");
  return permissions.filter((name) => !data.scopes.includes(name));
}

/** Whether Facebook has the whole Reel and has finished working on it. */
export async function reelReady(id: string, page: Page, get: Fetch = fetch): Promise<boolean> {
  const { status } = await ask(get, `${id}?fields=status`, page.token);
  return status?.uploading_phase?.status === 'complete' && status?.processing_phase?.status === 'complete';
}

/** What Facebook says about a Reel now, in one line. */
export async function reelStatus(id: string, page: Page, get: Fetch = fetch): Promise<string> {
  const { status, permalink_url: link } = await ask(get, `${id}?fields=status,permalink_url`, page.token);
  const phase = status?.publishing_phase ?? {};
  const problem = [status?.uploading_phase, status?.processing_phase, phase].flatMap((part) => part?.errors ?? (part?.error ? [part.error] : [])).map(({ message }) => message).join('; ');
  const when = phase.publish_status === 'scheduled' && phase.publish_time ? ` for ${philippineTime(new Date(typeof phase.publish_time === 'number' ? phase.publish_time * 1000 : phase.publish_time))}, Philippine time` : '';
  return [`${phase.publish_status ?? status?.video_status ?? 'unknown'}${when}`, problem, link && new URL(link, pageAddress).href].filter(Boolean).join('  ');
}
