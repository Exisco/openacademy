import { existsSync, readdirSync, readFileSync } from 'node:fs';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { getPlannedLesson } from '../src/curriculum/catalogue';
import { addLink, justPosted, linkComment, movePost, readPost, schedulePost } from '../src/lessons/lesson-post';
import { lessonFile } from '../src/lessons/video-upload';

const page = { id: '42', name: 'Mulat', token: 'page-token' };
const picture = new Uint8Array([1, 2, 3]);
const text = (at = '2027-01-04T17:00', caption = 'Nasaan si Bibo?') => `---\nat: ${at}\nalt: A duck\n---\n\n${caption}\n`;
const post = readPost('ang-bibe-ni-abe', text());
const now = new Date('2026-12-28T00:00:00Z');

function facebook(...answers: object[]) {
  const asked: { url: string; body: Record<string, unknown> | undefined }[] = [];
  const get = (async (url: string, init: RequestInit) => {
    asked.push({ url, body: init.body ? Object.fromEntries(init.body as FormData) : undefined });
    return new Response(JSON.stringify(answers.shift() ?? {}));
  }) as unknown as typeof fetch;
  return { asked, get };
}

describe('the posts in scripts/posts', () => {
  const ids = readdirSync('scripts/posts').filter((name) => name.endsWith('.md') && name !== 'README.md').map((name) => name.slice(0, -3));
  const posts = ids.map((id) => readPost(id, readFileSync(`scripts/posts/${id}.md`, 'utf8')));
  it.each(ids)('%s has a lesson, and a picture of the right size that names it', async (id) => {
    expect(existsSync(lessonFile(getPlannedLesson(id)))).toBe(true);
    expect(posts.find((one) => one.id === id)!.alt).toContain(`mulat.ph/lessons/${id}`);
    const { width, height, size } = await sharp(readFileSync(`scripts/posts/${id}.png`)).metadata();
    expect([width, height]).toEqual([1080, 1350]);
    expect(size).toBeLessThan(1_000_000);
  });
  it('are on different days', () => {
    expect(new Set(posts.map(({ at }) => at.getTime())).size).toBe(posts.length);
  });
});

it('refuses a caption with a link or a mention, a wrong day and missing parts', () => {
  expect(() => readPost('ang-bibe-ni-abe', text(undefined, 'mulat.ph'))).toThrow('web address');
  expect(() => readPost('ang-bibe-ni-abe', text(undefined, 'Hi @followers'))).toThrow('followers');
  expect(() => readPost('ang-bibe-ni-abe', text('2027-01-05T17:00'))).toThrow('Monday, Wednesday or Friday');
  expect(() => readPost('ang-bibe-ni-abe', 'Nasaan si Bibo?')).toThrow('needs');
  expect(() => readPost('no-such-lesson', text())).toThrow();
});

describe('scheduling a post', () => {
  it('sends the picture, words and Philippine time', async () => {
    const { asked, get } = facebook({ data: [] }, { id: '7' });
    expect(await schedulePost(post, picture, page, get, now)).toBe(true);
    expect(asked[1].url).toBe('https://graph.facebook.com/v26.0/42/photos');
    expect(asked[1].body).toMatchObject({ caption: 'Nasaan si Bibo?', alt_text_custom: 'A duck', published: 'false', scheduled_publish_time: '1799053200' });
    expect((asked[1].body!.source as File).size).toBe(3);
  });
  it('sends nothing twice, also after someone reworded or moved it', async () => {
    for (const there of [{ message: 'Nasaan si Bibo?', scheduled_publish_time: 1 }, { message: 'New words', scheduled_publish_time: 1799053200 }]) {
      const { asked, get } = facebook({ data: [{ id: '42_7', ...there }] });
      expect(await schedulePost(post, picture, page, get, now)).toBe(false);
      expect(asked).toHaveLength(1);
    }
  });
  it('stops for a time that Facebook does not take, or without a yes from Facebook', async () => {
    await expect(schedulePost(post, picture, page, facebook().get, new Date('2027-01-04T08:50:00Z'))).rejects.toThrow('passed');
    await expect(schedulePost(post, picture, page, facebook().get, new Date('2026-11-01T00:00:00Z'))).rejects.toThrow('29 days');
    await expect(schedulePost(post, picture, page, facebook({ data: [] }, {}).get, now)).rejects.toThrow('confirm');
  });
});

describe('moving a post', () => {
  const held = { data: [{ id: '42_7', message: 'Nasaan si Bibo?', scheduled_publish_time: 1799053200 - 7200 }] };
  it('gives Facebook the new time, and checks that it took it', async () => {
    const { asked, get } = facebook(held, { success: true }, { scheduled_publish_time: 1799053200 });
    expect(await movePost(post, page, get, now)).toBe('moved');
    expect(asked[1]).toEqual({ url: 'https://graph.facebook.com/v26.0/42_7', body: { scheduled_publish_time: '1799053200' } });
    await expect(movePost(post, page, facebook(held, { success: true }, { scheduled_publish_time: 1799046000 }).get, now)).rejects.toThrow('old time');
  });
  it('sends nothing for a post that is on time or was cancelled', async () => {
    const onTime = facebook({ data: [{ id: '42_7', message: 'Nasaan si Bibo?', scheduled_publish_time: 1799053200 }] });
    expect(await movePost(post, page, onTime.get, now)).toBe('there');
    const cancelled = facebook({ data: [] });
    expect(await movePost(post, page, cancelled.get, now)).toBe('no post');
    expect([onTime.asked.length, cancelled.asked.length]).toEqual([1, 1]);
  });
});

describe('the comment with the lesson', () => {
  const there = { data: [{ id: '42_7', message: 'Nasaan si Bibo?', created_time: '2027-01-04T09:00:02+0000' }] };
  it('is due for a day after the post', () => {
    const due = (time: string) => justPosted([post], new Date(time)).length;
    expect([due('2027-01-04T08:59:00Z'), due('2027-01-04T09:07:00Z'), due('2027-01-05T09:07:00Z')]).toEqual([0, 1, 0]);
  });
  it('links to the lesson, once', async () => {
    const first = facebook(there, { data: [{ message: 'Ang ganda!' }] }, { id: '8' });
    expect(await addLink(post, page, first.get)).toBe('added');
    expect(first.asked[2]).toEqual({ url: 'https://graph.facebook.com/v26.0/42_7/comments', body: { message: linkComment('ang-bibe-ni-abe') } });
    expect(linkComment('ang-bibe-ni-abe')).toContain('https://mulat.ph/lessons/ang-bibe-ni-abe/');
    expect(await addLink(post, page, facebook(there, { data: [{ message: linkComment('ang-bibe-ni-abe') }] }).get)).toBe('there');
  });
  it('is left out when the post was cancelled', async () => {
    expect(await addLink(post, page, facebook({ data: [] }).get)).toBe('no post');
  });
});
