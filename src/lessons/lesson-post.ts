/**
 * Posts on our Facebook Page that invite parents to a lesson: a picture and a caption, and later a comment with the lesson's address.
 * scripts/posts/ holds them, and scripts/facebook.mjs sends them. Meta's own API:
 * https://developers.facebook.com/docs/graph-api/reference/page/photos
 */
import { siteAddress } from '../config/address.ts';
import { getPlannedLesson } from '../curriculum/catalogue.ts';
import { ask, type Page } from './facebook.ts';
import { publishTime, Stop } from './video-upload.ts';

type Fetch = typeof fetch;

export interface LessonPost { id: string; at: Date; alt: string; caption: string }

/** Reads scripts/posts/<lesson>.md: the Philippine time and the picture's description, then the caption. */
export function readPost(id: string, text: string): LessonPost {
  getPlannedLesson(id);
  const [, head, caption = ''] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text) ?? [];
  const field = (name: string) => new RegExp(`^${name}: (.+)$`, 'm').exec(head ?? '')?.[1].trim();
  const given = field('at');
  const alt = field('alt');
  if (!given || !alt || !caption.trim()) throw new Stop(`The post for ${id} needs "at:" and "alt:" between lines of ---, and then a caption.`);
  const at = publishTime(given, new Date(0));
  if (![1, 3, 5].includes(new Date(`${given.slice(0, 10)}T00:00:00Z`).getUTCDay())) throw new Stop(`The post for ${id} isn't on a Monday, Wednesday or Friday.`);
  // Facebook may limit how many posts and comments with links a Page gets each month, so only the comment has one.
  if (/https?:|www\.|\.ph\b/i.test(caption)) throw new Stop(`The caption for ${id} holds a web address. The picture and the comment have it.`);
  // It can't be sent as a mention, and would show as plain letters.
  if (/@(followers|everyone|highlight)/i.test(caption)) throw new Stop(`The caption for ${id} mentions followers, which only a person can do on Facebook.`);
  return { id, at, alt, caption: caption.trim() };
}

export const linkComment = (id: string) => `Ready to try it with your child? 💚 Here's the full lesson, free and with no account needed: ${siteAddress}/lessons/${getPlannedLesson(id).id}/`;

const minute = 60_000;
const plain = (text = '') => text.replace(/\s+/g, ' ').trim();
const timeOf = (given: string | number) => (typeof given === 'number' || /^\d+$/.test(given) ? Number(given) * 1000 : Date.parse(given));
interface Found { id: string; message?: string; created_time?: string; scheduled_publish_time?: string | number }
/** The same words or the same time, so a post that someone reworded or moved in Meta Business Suite is still found. */
const isPost = (found: Found, post: LessonPost) =>
  plain(found.message) === plain(post.caption) || Math.abs(timeOf(found.scheduled_publish_time ?? found.created_time ?? '') - post.at.getTime()) < minute;

function checkTime(post: LessonPost, now: Date): void {
  const ahead = (post.at.getTime() - now.getTime()) / minute;
  if (ahead < 15) throw new Stop('its time has passed, or is less than 15 minutes away. Give it a later one.');
  if (ahead > 29 * 24 * 60) throw new Stop('its time is more than 29 days away, and Facebook holds a post for 30 at most. Schedule it nearer its time.');
}

/** Has Facebook post the picture at its time. Answers false, and sends nothing, if Facebook already holds that post. */
export async function schedulePost(post: LessonPost, picture: Uint8Array<ArrayBuffer>, page: Page, get: Fetch = fetch, now = new Date()): Promise<boolean> {
  checkTime(post, now);
  const { data = [] } = await ask(get, `${page.id}/scheduled_posts?fields=id,message,scheduled_publish_time&limit=100`, page.token);
  if (data.some((found: Found) => isPost(found, post))) return false;
  const body = new FormData();
  body.append('caption', post.caption);
  body.append('alt_text_custom', post.alt);
  body.append('published', 'false');
  body.append('unpublished_content_type', 'SCHEDULED');
  body.append('scheduled_publish_time', String(post.at.getTime() / 1000));
  body.append('source', new Blob([picture], { type: 'image/png' }), `${post.id}.png`);
  let id: string | undefined;
  try {
    ({ id } = await ask(get, `${page.id}/photos`, page.token, body));
  } catch (error) {
    if (error instanceof Stop) throw error;
  }
  // Trying again blindly could post it twice.
  if (!id) throw new Stop('Facebook didn\'t confirm the post. Look at the scheduled posts in Meta Business Suite before you try again.');
  return true;
}

/** Moves a post that Facebook holds to the time in its file. It never makes a post, so one that someone cancelled stays cancelled. */
export async function movePost(post: LessonPost, page: Page, get: Fetch = fetch, now = new Date()): Promise<'moved' | 'there' | 'no post'> {
  const { data = [] } = await ask(get, `${page.id}/scheduled_posts?fields=id,message,scheduled_publish_time&limit=100`, page.token);
  const found = data.find((one: Found) => isPost(one, post));
  if (!found) return 'no post';
  const onTime = (one: Found) => Math.abs(timeOf(one.scheduled_publish_time ?? '') - post.at.getTime()) < minute;
  if (onTime(found)) return 'there';
  checkTime(post, now);
  await ask(get, found.id, page.token, { scheduled_publish_time: String(post.at.getTime() / 1000) });
  // Facebook can answer yes without changing the time, so look.
  if (!onTime(await ask(get, `${found.id}?fields=scheduled_publish_time`, page.token))) throw new Stop('Facebook kept the old time. Move it in Meta Business Suite.');
  return 'moved';
}

/** Posts that went public in the last day. Their comment is due. */
export const justPosted = (posts: LessonPost[], now = new Date()): LessonPost[] =>
  posts.filter(({ at }) => at <= now && now.getTime() - at.getTime() < 24 * 60 * minute);

/** Comments the lesson's address under its post, once. Facebook takes a comment only after the post is public. */
export async function addLink(post: LessonPost, page: Page, get: Fetch = fetch): Promise<'added' | 'there' | 'no post'> {
  const { data = [] } = await ask(get, `${page.id}/published_posts?fields=id,message,created_time&limit=50`, page.token);
  const found = data.find((one: Found) => isPost(one, post));
  if (!found) return 'no post';
  const { data: comments = [] } = await ask(get, `${found.id}/comments?fields=message&filter=stream&limit=100`, page.token);
  if (comments.some(({ message = '' }) => message.includes(`/lessons/${post.id}`))) return 'there';
  const { id } = await ask(get, `${found.id}/comments`, page.token, { message: linkComment(post.id) });
  if (!id) throw new Stop('Facebook didn\'t confirm the comment. Look at the post before you try again.');
  return 'added';
}
