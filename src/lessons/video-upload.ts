/**
 * Uploads a lesson's video to YouTube, for `npm run video` (scripts/video.mjs). It uses YouTube's own API:
 * https://developers.google.com/youtube/v3/docs/videos/insert
 */
import { getPlannedLesson, getSubject, plannedLessons, subjects, type PlannedLesson } from '../curriculum/catalogue.ts';
import { getLevel, type Language } from '../curriculum/levels.ts';

type Fetch = typeof fetch;

/** A problem to tell the person in plain words, without a stack trace. */
export class Stop extends Error {}
/** YouTube takes no more videos today. */
export class LimitReached extends Stop {}
/** YouTube had an error of its own, so a change may have arrived or not. */
export class Unclear extends Stop {}

/** Our channel, where every lesson video goes. YouTube Studio shows this id under Settings > Channel > Advanced settings. */
export const channelId = 'UCxHLyXVF7cPj0gWIJAeFqkg';
/** The same channel's address for people, with its @ name. A new name in YouTube Studio needs a change here too. */
export const channelAddress = 'https://www.youtube.com/@mulatacademy';

/**
 * Lets us add videos, see which channel was picked, and make a video public. YouTube has no smaller permission
 * for that last one. It would also let us delete videos, which nothing here does.
 */
export const scope = 'https://www.googleapis.com/auth/youtube.force-ssl';
/**
 * For the sign-in that GitHub keeps: it can add videos, thumbnails and a time to go public, and look at the channel.
 * It can't change or delete a video that is already there.
 */
export const uploadScope = 'https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly';
const signInAddress = 'https://accounts.google.com/o/oauth2/v2/auth';
const tokenAddress = 'https://oauth2.googleapis.com/token';
const thumbnailAddress = 'https://www.googleapis.com/upload/youtube/v3/thumbnails/set';
const signedInChannelAddress = 'https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true';
const uploadAddress = 'https://www.googleapis.com/upload/youtube/v3/videos';
const videosAddress = 'https://www.googleapis.com/youtube/v3/videos';
const playlistsAddress = 'https://www.googleapis.com/youtube/v3/playlists';
const playlistItemsAddress = 'https://www.googleapis.com/youtube/v3/playlistItems';

export interface Client { id: string; secret: string }

/** Reads the file that Google Cloud gives for a "Desktop app" client. */
export function readClient(json: string): Client {
  let installed;
  try {
    ({ installed } = JSON.parse(json));
  } catch {
    // Reported below.
  }
  if (!installed?.client_id || !installed.client_secret) throw new Stop('That isn\'t the file of a "Desktop app" client. In Google Cloud, create a client of that type and download its JSON file.');
  return { id: installed.client_id, secret: installed.client_secret };
}

export const signInUrl = (client: Client, redirect: string, state: string, challenge: string, wanted = scope) =>
  `${signInAddress}?${new URLSearchParams({
    client_id: client.id,
    redirect_uri: redirect,
    response_type: 'code',
    scope: wanted,
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256',
    // "offline" and "consent" give a token that lasts. "select_account" asks again who you are, so you can pick another channel.
    access_type: 'offline',
    prompt: 'select_account consent',
  })}`;

const signInAgain = 'Run: npm run video -- login. For a secret on GitHub, add --for-github (YOUTUBE_SIGN_IN) or --for-playlists (YOUTUBE_PLAYLIST_SIGN_IN), and paste the new sign-in there.';

async function askForToken(client: Client, more: Record<string, string>, get: Fetch) {
  const answer = await get(tokenAddress, { method: 'POST', body: new URLSearchParams({ client_id: client.id, client_secret: client.secret, ...more }) });
  const reply = await answer.json().catch(() => ({}));
  if (reply.error === 'invalid_grant') throw new Stop(`Google no longer accepts the saved sign-in. ${signInAgain}`);
  if (!answer.ok) throw new Stop(`Google refused the sign-in: ${reply.error_description ?? reply.error ?? answer.status}`);
  return reply;
}

/** The lasting token. Keep it as private as a password. */
export async function finishSignIn(client: Client, code: string, verifier: string, redirect: string, get: Fetch = fetch, wanted = scope): Promise<string> {
  const reply = await askForToken(client, { grant_type: 'authorization_code', code, code_verifier: verifier, redirect_uri: redirect }, get);
  const given = reply.scope?.split(' ') ?? [];
  if (!wanted.split(' ').every((one) => given.includes(one))) throw new Stop('Google gave no permission to manage the channel\'s videos. Sign in again, and tick every box.');
  if (!reply.refresh_token) throw new Stop('Google gave no lasting sign-in. Try again.');
  return reply.refresh_token;
}

export const accessToken = async (client: Client, refreshToken: string, get: Fetch = fetch): Promise<string> =>
  (await askForToken(client, { grant_type: 'refresh_token', refresh_token: refreshToken }, get)).access_token;

/** Stops unless the sign-in is for our channel. YouTube ties each sign-in to one channel, so an upload can't name another. */
export async function checkChannel(access: string, get: Fetch = fetch): Promise<string> {
  const answer = await get(signedInChannelAddress, { headers: { Authorization: `Bearer ${access}` } });
  if (!answer.ok) throw await refusal(answer);
  const [found] = (await answer.json()).items ?? [];
  if (!found) throw new Stop(noChannel);
  if (found.id !== channelId) throw new Stop(`This sign-in is for the channel "${found.snippet.title}" (${found.id}), but lesson videos go to ${channelId}. Sign in again and pick that channel. ${signInAgain}`);
  return found.snippet.title;
}

/** Where a planned lesson's file is. */
export const lessonFile = ({ level, subject, id }: PlannedLesson) => `src/content/lessons/${level}/${subject}/${id}.md`;

const settings = { selfDeclaredMadeForKids: true, embeddable: true };
interface Status { selfDeclaredMadeForKids: boolean; embeddable: boolean; privacyStatus: 'unlisted' | 'private'; publishAt?: string }

const words: Record<Language, { read: string; madeWith: string }> = {
  en: { read: 'Read the full lesson and try the practice exam', madeWith: 'Made with Mulat.' },
  fil: { read: 'Basahin ang buong aralin at subukan ang pagsusulit', madeWith: 'Ginawa sa tulong ni Mulat.' },
};

/** The lesson's video, or its Short: a puzzle about the same idea, upright for phones. Each is named on a line of the lesson's file. */
export type Kind = 'youtube' | 'short';

/** YouTube makes an upright or square video a Short if it lasts up to three minutes: https://support.google.com/youtube/answer/15424877 */
export function kindOf(width: number, height: number, seconds: number): Kind {
  if (width > height) return 'youtube';
  if (seconds > 180) throw new Stop('A Short can last three minutes at most, and this one is longer.');
  return 'short';
}

/** What YouTube is told about a lesson's video. `objective` is that part of the lesson, as Markdown. */
export function describeVideo(planId: string, objective: string, site: string, siteName: string, kind: Kind = 'youtube') {
  const plan = getPlannedLesson(planId);
  const { read, madeWith } = words[plan.language];
  const title = `${plan.title} | ${getLevel(plan.level).name} ${getSubject(plan.subject).name} ${kind === 'short' ? '#Shorts' : `| ${siteName}`}`;
  // YouTube refuses these two signs in both, and longer titles.
  const plain = (text: string) => text.replace(/[<>]/g, '');
  if (title.length > 100) throw new Stop(`YouTube allows 100 characters in a title, and this one has ${title.length}: ${title}`);
  return {
    snippet: {
      title: plain(title),
      description: plain(`${objective.replace(/[*_`]/g, '').trim()}\n\n${read}: ${new URL(`/lessons/${plan.id}/`, site)}\n\n${madeWith}`),
      // Education
      categoryId: '27',
      defaultLanguage: plan.language,
      defaultAudioLanguage: plan.language,
    },
    // Unlisted until a person has watched it: see setPrivacy. Without a privacy setting, YouTube would make it public.
    status: { ...settings, privacyStatus: 'unlisted' } as Status,
  };
}
export type VideoDetails = ReturnType<typeof describeVideo>;

/**
 * Has YouTube make the video public by itself at that time. YouTube takes a time only for a private video that was never public:
 * https://developers.google.com/youtube/v3/docs/videos#status.publishAt
 */
export const publishLater = ({ snippet, status }: VideoDetails, at: Date): VideoDetails =>
  ({ snippet, status: { ...status, privacyStatus: 'private', publishAt: at.toISOString() } });

/** Reads "2026-12-28T17:00" as a time in the Philippines, where our viewers are and clocks never change. */
export function publishTime(given: string, now = new Date()): Date {
  const at = new Date(/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(given) ? `${given}+08:00` : NaN);
  if (Number.isNaN(at.getTime())) throw new Stop(`"${given}" isn't a time like 2026-12-28T17:00. It is read as Philippine time.`);
  // YouTube would make it public at once.
  if (at <= now) throw new Stop(`${given} in the Philippines has passed.`);
  return at;
}

/** A time as people in the Philippines write it, such as "Mon, 28 Dec 2026, 17:00". */
export const philippineTime = (at: Date) =>
  at.toLocaleString('en-GB', { timeZone: 'Asia/Manila', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

const noChannel = 'This Google account has no YouTube channel yet. Create one at https://www.youtube.com/create_channel, then sign in again.';

async function refusal(answer: Response): Promise<Stop> {
  const { error } = await answer.json().catch(() => ({}));
  const reason = error?.errors?.[0]?.reason;
  if (reason === 'youtubeSignupRequired') return new Stop(noChannel);
  if (reason === 'insufficientPermissions') return new Stop(`The saved sign-in is too old for this. ${signInAgain}`);
  if (reason === 'accessNotConfigured' || reason === 'SERVICE_DISABLED') return new Stop('The YouTube Data API v3 isn\'t turned on in your Google Cloud project. Turn it on, wait a few minutes and try again.');
  if (reason === 'uploadLimitExceeded' || reason === 'quotaExceeded' || reason === 'rateLimitExceeded') return new LimitReached(`YouTube takes no more videos today: ${error.message}`);
  return new (answer.status < 500 ? Stop : Unclear)(`YouTube refused: ${error?.message ?? answer.status}`);
}

export interface Uploaded { id: string; channel?: string; privacy?: string; publishAt?: string; madeForKids?: boolean }

/** Sends the video. If the connection breaks, it asks YouTube how much arrived and goes on from there. */
export async function uploadVideo(video: Uint8Array<ArrayBuffer>, details: VideoDetails, token: string, get: Fetch = fetch, wait = (ms: number) => new Promise((done) => setTimeout(done, ms))): Promise<Uploaded> {
  const start = await get(`${uploadAddress}?uploadType=resumable&part=snippet,status&notifySubscribers=false`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Length': String(video.length), 'X-Upload-Content-Type': 'video/*' },
    body: JSON.stringify(details),
  });
  const place = start.headers.get('location');
  if (!start.ok || !place) throw await refusal(start);

  let sent = 0;
  let asking = false;
  for (let tries = 1; tries <= 6; tries++) {
    const range = asking ? `bytes */${video.length}` : `bytes ${sent}-${video.length - 1}/${video.length}`;
    let answer: Response | undefined;
    try {
      answer = await get(place, { method: 'PUT', headers: { Authorization: `Bearer ${token}`, 'Content-Range': range }, body: asking ? undefined : video.subarray(sent) });
    } catch {
      // The connection broke. Ask below what arrived.
    }
    if (answer?.ok) {
      const { id, snippet, status } = await answer.json();
      return { id, channel: snippet?.channelTitle, privacy: status?.privacyStatus, publishAt: status?.publishAt, madeForKids: status?.selfDeclaredMadeForKids };
    }
    if (answer?.status === 308) {
      // YouTube names the last byte it has, or nothing if none arrived.
      const last = answer.headers.get('range')?.match(/-(\d+)$/)?.[1];
      sent = last ? Number(last) + 1 : 0;
      asking = false;
      continue;
    }
    if (answer && answer.status < 500) throw await refusal(answer);
    asking = true;
    await wait(1000 * 2 ** tries);
  }
  // Trying again blindly could leave two copies on the channel.
  throw new Stop('The connection broke too often. Look in YouTube Studio to see if the video arrived before you try again.');
}

/** Puts a picture on a video, in place of the frame that YouTube picked. */
export async function setThumbnail(id: string, picture: Uint8Array<ArrayBuffer>, token: string, get: Fetch = fetch): Promise<void> {
  if (picture.length > 2_000_000) throw new Stop('YouTube takes thumbnails of up to 2 MB, and this one is bigger.');
  const answer = await get(`${thumbnailAddress}?videoId=${id}`, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'image/png' }, body: picture });
  // YouTube says only "forbidden" here, and an unverified channel is the usual reason.
  if (answer.status === 403) throw new Stop(`${(await refusal(answer)).message}\nYour channel may need a verified phone number before it can have thumbnails of its own: https://www.youtube.com/verify`);
  if (!answer.ok) throw await refusal(answer);
}

const jsonHeaders = (token: string) => ({ Authorization: `Bearer ${token}`, 'Content-Type': 'application/json; charset=UTF-8' });

/** What YouTube says about a video now. */
export async function findVideo(id: string, token: string, get: Fetch = fetch) {
  const found = await get(`${videosAddress}?part=snippet,status&id=${id}`, { headers: jsonHeaders(token) });
  if (!found.ok) throw await refusal(found);
  const video = (await found.json()).items?.[0];
  if (!video?.status) throw new Stop(`YouTube has no video ${id}.`);
  return { title: video.snippet?.title as string | undefined, status: video.status };
}

/** Those of these videos that YouTube still has, by id. */
export async function findVideos(ids: string[], token: string, get: Fetch = fetch): Promise<Map<string, OnChannel>> {
  const found = new Map<string, OnChannel>();
  // YouTube answers for 50 at a time.
  for (let i = 0; i < ids.length; i += 50) {
    const answer = await get(`${videosAddress}?part=status&id=${ids.slice(i, i + 50).join(',')}`, { headers: jsonHeaders(token) });
    if (!answer.ok) throw await refusal(answer);
    for (const { id, status } of (await answer.json()).items ?? []) found.set(id, { id, privacy: status.privacyStatus, publishAt: status.publishAt });
  }
  return found;
}

/** Changes who can see a video, and when. `status` is what YouTube has now: it resets some settings that a change leaves out. */
async function changeStatus(id: string, status: Record<string, unknown>, change: { privacyStatus: string; publishAt?: string }, token: string, get: Fetch) {
  const { embeddable, license, publicStatsViewable } = status;
  const wanted = { embeddable, license, publicStatsViewable, selfDeclaredMadeForKids: true, ...change };
  const answer = await get(`${videosAddress}?part=status`, { method: 'PUT', headers: jsonHeaders(token), body: JSON.stringify({ id, status: wanted }) });
  if (!answer.ok) throw await refusal(answer);
  const now = (await answer.json()).status;
  if (now?.privacyStatus !== change.privacyStatus || now.selfDeclaredMadeForKids !== true)
    throw new Stop(`Look at https://youtu.be/${id} in YouTube Studio. It should be ${change.privacyStatus} and made for kids, but YouTube says "${now?.privacyStatus}" and made for kids "${now?.selfDeclaredMadeForKids}".`);
  return now;
}

/** Lets everyone find a video, or only people with its link. Changes nothing else about it. */
export async function setPrivacy(id: string, privacyStatus: 'public' | 'unlisted', token: string, get: Fetch = fetch): Promise<void> {
  const { status } = await findVideo(id, token, get);
  if (status.publishAt && privacyStatus === 'public') throw new Stop(`https://youtu.be/${id} is scheduled for ${status.publishAt}, and YouTube makes it public by itself then.`);
  await changeStatus(id, status, { privacyStatus }, token, get);
}

/** Moves a scheduled video to another time. */
export async function reschedule(id: string, at: Date, token: string, get: Fetch = fetch): Promise<void> {
  const { status } = await findVideo(id, token, get);
  // Anything else would become private, and take a video that people can watch away from them.
  if (status.privacyStatus !== 'private' || !status.publishAt) throw new Stop(`https://youtu.be/${id} isn't scheduled: YouTube says "${status.privacyStatus}".`);
  const now = await changeStatus(id, status, { privacyStatus: 'private', publishAt: at.toISOString() }, token, get);
  if (new Date(now.publishAt ?? NaN).getTime() !== at.getTime())
    throw new Stop(`Look at https://youtu.be/${id} in YouTube Studio. It should be scheduled for ${at.toISOString()}, but YouTube says "${now.publishAt}".`);
}

/** Every item of a list that YouTube gives in pages. */
async function listAll(address: string, token: string, get: Fetch) {
  const items = [];
  let page = '';
  do {
    const answer = await get(`${address}&maxResults=50${page && `&pageToken=${page}`}`, { headers: jsonHeaders(token) });
    if (!answer.ok) throw await refusal(answer);
    const reply = await answer.json();
    items.push(...(reply.items ?? []));
    page = reply.nextPageToken ?? '';
  } while (page);
  return items;
}

/** Only `findVideos` gives `publishAt`, for a scheduled video. */
export interface OnChannel { id: string; privacy: string; publishAt?: string }

/** Every video on our channel, newest first, private ones too. */
export async function channelUploads(token: string, get: Fetch = fetch): Promise<(OnChannel & { title: string })[]> {
  // YouTube keeps all of a channel's uploads in a list with the channel's own id, newest first.
  const items = await listAll(`${playlistItemsAddress}?part=snippet,status&playlistId=UU${channelId.slice(2)}`, token, get);
  return items.map(({ snippet, status }) => ({ title: snippet.title, id: snippet.resourceId.videoId, privacy: status.privacyStatus }));
}

/**
 * A lesson's video: the one that an earlier run wrote down, or else the newest with the lesson's title. `uploads` is newest first.
 * `rivals` have the same title and may be newer than the one written down, because YouTube's list shows them before it or leaves it out.
 * Only a person knows whether one of those replaces it.
 */
export function lessonVideo(uploads: (OnChannel & { title: string })[], title: string, written?: OnChannel): { video?: OnChannel; rivals: OnChannel[] } {
  const same = uploads.filter((one) => one.title === title);
  if (!written) return { video: same[0], rivals: [] };
  const place = uploads.findIndex(({ id }) => id === written.id);
  return { video: written, rivals: same.filter((one) => one.id !== written.id && (place < 0 || uploads.indexOf(one) < place)) };
}

/**
 * The public video of each lesson, for its grade's playlist. `lessons` gives the title of each lesson's video, and the video that its page names.
 * The page's video comes first. Without one that is public, it's the newest public upload with the lesson's title that no other page names,
 * because a video goes public before a pull request names it. `uploads` has every video, newest first.
 */
export function publicVideos(lessons: { id: string; title: string; named?: string }[], uploads: (OnChannel & { title: string })[]): Map<string, string> {
  const open = uploads.filter(({ privacy }) => privacy === 'public');
  const taken = new Set(lessons.map(({ named }) => named));
  return new Map(lessons.flatMap(({ id, title, named }) => {
    const video = open.find((one) => one.id === named) ?? open.find((one) => one.title === title && !taken.has(one.id));
    return video ? [[id, video.id] as const] : [];
  }));
}

async function create(address: string, body: object, token: string, get: Fetch) {
  const answer = await get(address, { method: 'POST', headers: jsonHeaders(token), body: JSON.stringify(body) });
  if (!answer.ok) throw await refusal(answer);
  return answer.json();
}

/** The lessons of a grade, one subject after another, each in the order to learn them. */
export const gradeOrder = (level: string) =>
  subjects.flatMap((subject) => plannedLessons.filter((plan) => plan.level === level && plan.subject === subject.id).map((plan) => plan.id));

/** A playlist, the videos inside, in order, and those that this run added. */
export interface Playlist { id: string; inside: string[]; added: string[] }

/**
 * Puts a lesson's video in its grade's public playlist, between the lessons before and after it. Makes the playlist if it's missing.
 * `videos` gives the video of each lesson that has one.
 * `lists` keeps the playlists by title. Give the same one for a whole run, because YouTube can take a while to show what was just made or added.
 * After an unclear answer or a broken connection, end the run: a change may have arrived, and the next run looks again.
 * Right after a playlist is made, YouTube can refuse its first video with 409, "already exists". So look inside, and add the video if it isn't there.
 */
export async function addToPlaylist(planId: string, videos: Map<string, string>, siteName: string, token: string, lists: Map<string, Playlist>, get: Fetch = fetch, wait = (ms: number) => new Promise((done) => setTimeout(done, ms))): Promise<{ title: string; id: string; added: boolean }> {
  const { level } = getPlannedLesson(planId);
  const video = videos.get(planId);
  if (!video) throw new Stop('This lesson has no video yet.');
  // People would see a gap in the playlist.
  const { status } = await findVideo(video, token, get);
  if (status.privacyStatus !== 'public') throw new Stop(`https://youtu.be/${video} isn't public yet. Add it once it is.`);
  const title = `${getLevel(level).name} lessons | ${siteName}`;
  const look = async (id: string): Promise<string[]> => (await listAll(`${playlistItemsAddress}?part=snippet&playlistId=${id}`, token, get)).map((item) => item.snippet.resourceId.videoId);
  let list = lists.get(title);
  if (!list) {
    const found = (await listAll(`${playlistsAddress}?part=snippet&mine=true`, token, get)).find((one) => one.snippet.title === title);
    list = found
      ? { id: found.id, inside: await look(found.id), added: [] }
      : { id: (await create(`${playlistsAddress}?part=snippet,status`, { snippet: { title }, status: { privacyStatus: 'public' } }, token, get)).id, inside: [], added: [] };
    lists.set(title, list);
  }
  const { id } = list;
  if (list.inside.includes(video)) return { title, id, added: false };
  const order = gradeOrder(level).map((other) => videos.get(other));
  const placeOf = (one: string, inside: string[]) => {
    const later = new Set(order.slice(order.indexOf(one) + 1));
    const next = inside.findIndex((other) => later.has(other));
    return next < 0 ? inside.length : next;
  };
  for (let tries = 1; ; tries++) {
    const position = placeOf(video, list.inside);
    const answer = await get(`${playlistItemsAddress}?part=snippet`, { method: 'POST', headers: jsonHeaders(token), body: JSON.stringify({ snippet: { playlistId: id, position, resourceId: { kind: 'youtube#video', videoId: video } } }) });
    if (answer.ok) {
      list.inside.splice(position, 0, video);
      list.added.push(video);
      break;
    }
    const refused = await refusal(answer);
    if (refused instanceof LimitReached || refused instanceof Unclear) throw refused;
    if (answer.status !== 409 || tries === 4) throw new Stop(`${refused.message}. The playlist "${title}" is there, but https://youtu.be/${video} isn't in it yet.`);
    await wait(5000 * tries);
    const inside = await look(id);
    // YouTube may not show what this run added yet.
    for (const one of list.added) if (!inside.includes(one)) inside.splice(placeOf(one, inside), 0, one);
    list.inside = inside;
    if (list.inside.includes(video)) {
      list.added.push(video);
      break;
    }
  }
  return { title, id, added: true };
}

/** The id in a video's address, or the id itself. */
export function videoId(given: string): string {
  const id = given.match(/^(?:https:\/\/(?:youtu\.be\/|(?:www\.)?youtube\.com\/(?:watch\?v=|shorts\/)))?([\w-]{11})(?:[?&].*)?$/)?.[1];
  if (!id) throw new Stop(`"${given}" isn't the address or id of a YouTube video.`);
  return id;
}

/** The lesson's file with the video or Short named in its front matter. */
export function addVideo(lesson: string, id: string, kind: Kind = 'youtube'): string {
  if (!/^[\w-]{11}$/.test(id)) throw new Stop(`"${id}" doesn't look like the id of a YouTube video.`);
  const end = lesson.indexOf('\n---', 3);
  if (!lesson.startsWith('---\n') || end < 0) throw new Stop('The lesson has no facts at the top of its file.');
  return `${lesson.slice(0, end)}\n${kind}: "${id}"${lesson.slice(end)}`;
}

const facts = (lesson: string) => lesson.slice(0, lesson.indexOf('\n---', 3));
export const hasVideo = (lesson: string, kind: Kind = 'youtube') => new RegExp(`^${kind}:`, 'm').test(facts(lesson));
export const videoOf = (lesson: string, kind: Kind = 'youtube') => facts(lesson).match(new RegExp(`^${kind}: "([\\w-]{11})"`, 'm'))?.[1];
