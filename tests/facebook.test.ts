import { describe, expect, it } from 'vitest';
import { checkPage, checkReel, checkReelTime, describeReel, missingPermissions, pageAddress, postReel, reelReady, reelStatus, rewordReel, signInToPage } from '../src/lessons/facebook';

const page = { id: '42', name: 'Mulat', token: 'page-token' };
const video = new Uint8Array([1, 2, 3]);
const json = (body: object, status = 200) => new Response(JSON.stringify(body), { status });

/** Answers each request in turn, and keeps what was asked. An Error stands for a broken connection. */
function facebook(...answers: (Response | Error)[]) {
  const asked: { url: string; headers: Headers; body: unknown }[] = [];
  const get = (async (url: string, init: RequestInit) => {
    asked.push({ url, headers: new Headers(init.headers), body: init.body instanceof URLSearchParams ? Object.fromEntries(init.body) : init.body });
    const answer = answers.shift()!;
    if (answer instanceof Error) throw answer;
    return answer;
  }) as unknown as typeof fetch;
  return { asked, get };
}
const sent = [json({ video_id: '7' }), json({ success: true })];
const upload = () => sent.map((answer) => answer.clone());

describe('signing in', () => {
  const ours = { id: '42', name: 'Mulat', username: 'MulatAcademy', tasks: ['CREATE_CONTENT'], access_token: 'page-token' };
  const signIn = (...pages: object[]) => signInToPage({ id: 'app', secret: 'hidden' }, 'short', facebook(json({ access_token: 'long' }), json({ data: pages })).get);
  it('keeps only our Page, and no secret', async () => {
    expect(await signIn({ ...ours, id: '1', username: 'another' }, ours)).toEqual(page);
  });
  it('stops for another Page, or without the right to post', async () => {
    await expect(signIn({ ...ours, username: 'another' })).rejects.toThrow(pageAddress);
    await expect(signIn({ ...ours, tasks: ['ANALYZE'] })).rejects.toThrow('full control');
  });
});

describe('posting a Reel', () => {
  it('sends the whole video, and leaves the time to Facebook', async () => {
    const { asked, get } = facebook(...upload(), json({ success: true }));
    expect(await postReel(video, 'Words', page, new Date('2026-12-29T09:00:00Z'), get)).toBe('7');
    expect(asked[1].url).toBe('https://rupload.facebook.com/video-upload/v26.0/7');
    expect(asked[1].headers.get('file_size')).toBe('3');
    expect(asked[2].body).toEqual({ upload_phase: 'finish', video_id: '7', description: 'Words', is_ai_generated: 'true', video_state: 'SCHEDULED', scheduled_publish_time: '1798534800' });
    expect(asked.map(({ url }) => url).join()).not.toContain('token');
  });
  it('posts at once without a time', async () => {
    const { asked, get } = facebook(...upload(), json({ success: true }));
    await postReel(video, 'Words', page, undefined, get);
    expect(asked[2].body).toMatchObject({ video_state: 'PUBLISHED' });
    expect(asked[2].body).not.toHaveProperty('scheduled_publish_time');
  });
  it('says when it is safe to try again, and when to look first', async () => {
    await expect(postReel(video, '', page, undefined, facebook(upload()[0], new Error('broken')).get)).rejects.toThrow('Nothing was posted');
    await expect(postReel(video, '', page, undefined, facebook(...upload(), new Error('broken')).get)).rejects.toThrow('Business Suite');
    await expect(postReel(video, '', page, undefined, facebook(json({ error: { code: 190, message: 'Expired' } }, 400)).get)).rejects.toThrow('facebook -- login');
  });
  it('takes only what Facebook takes', () => {
    expect(() => checkReel(1080, 1920, 17)).not.toThrow();
    expect(() => checkReel(1920, 1080, 17)).toThrow('upright');
    expect(() => checkReel(1080, 1920, 91)).toThrow('90 seconds');
    const now = new Date('2026-12-27T00:00:00Z');
    expect(() => checkReelTime(new Date('2027-01-10T02:00:00Z'), now)).not.toThrow();
    expect(() => checkReelTime(new Date('2026-12-27T00:05:00Z'), now)).toThrow('15 minutes');
    expect(() => checkReelTime(new Date('2027-01-26T00:00:00Z'), now)).toThrow('29 days');
  });
  it('names the lesson and what it teaches, without a link', () => {
    expect(describeReel('which-has-more', 'We tell **which** has more.')).toBe('Which has more? | Grade 1 Mathematics\n\nWe tell which has more.');
  });
  it('changes only the words of a Reel, and needs a yes from Facebook', async () => {
    const { asked, get } = facebook(json({ success: true }));
    await rewordReel('7', 'New words', page, get);
    expect(asked[0]).toMatchObject({ url: 'https://graph.facebook.com/v26.0/7', body: { description: 'New words' } });
    await expect(rewordReel('7', '', page, facebook(json({})).get)).rejects.toThrow('confirm');
  });
  it('says what Facebook has', async () => {
    const status = { video_status: 'ready', publishing_phase: { publish_status: 'scheduled', publish_time: 1798534800 } };
    expect(await reelStatus('7', page, facebook(json({ status, permalink_url: '/reel/7/' })).get)).toBe('scheduled for Tue, 29 Dec 2026, 17:00, Philippine time  https://www.facebook.com/reel/7/');
  });
});

it('calls a Reel ready only once Facebook has all of it and has worked on it', async () => {
  const ready = (uploading: string, processing: string) => reelReady('7', page, facebook(json({ status: { uploading_phase: { status: uploading }, processing_phase: { status: processing } } })).get);
  expect(await Promise.all([ready('complete', 'complete'), ready('complete', 'in_progress'), ready('in_progress', 'not_started')])).toEqual([true, false, false]);
});

it('names the Page while the sign-in works, and says so when it has ended', async () => {
  const { asked, get } = facebook(json({ name: 'Mulat' }), json({ error: { code: 190 } }, 400));
  expect(await checkPage(page, get)).toBe('Mulat');
  expect(asked[0].url).toContain('/42?fields=name');
  await expect(checkPage(page, get)).rejects.toThrow('no longer accepts');
});

it('names the permissions that a sign-in lacks, and keeps the token out of the address', async () => {
  const { asked, get } = facebook(json({ data: { scopes: ['pages_show_list', 'pages_read_engagement', 'pages_manage_posts'] } }), json({ data: {} }));
  expect(await missingPermissions(page, get)).toEqual(['pages_manage_engagement', 'pages_read_user_content']);
  expect(asked[0].url).not.toContain('page-token');
  await expect(missingPermissions(page, get)).rejects.toThrow('what the sign-in allows');
});
