import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { madeName, postTimes, readDates, stepFor, waitingVideos } from '../src/lessons/video-posting';
import { channelId, channelVideos, describeVideo, LimitReached, publicVideos, signInUrl, uploadScope, uploadVideo } from '../src/lessons/video-upload';

const json = (body: object, status = 200) => new Response(JSON.stringify(body), { status });

it('has dates that can be used in scripts/video-dates.json', () => {
  readDates(readFileSync('scripts/video-dates.json', 'utf8'));
});
it('refuses a wrong date, a wrong day, a date twice and an unknown lesson', () => {
  const read = (dates: object) => () => readDates(JSON.stringify(dates));
  expect(read({ 'which-has-more': '2027-02-30' })).toThrow('isn\'t a date');
  expect(read({ 'which-has-more': '2027-01-19' })).toThrow('Monday, Wednesday or Friday');
  expect(read({ 'which-has-more': '2027-01-18', 'talas-snack': '2027-01-18' })).toThrow('Two videos');
  expect(read({ 'no-such-lesson': '2027-01-18' })).toThrow();
});
it('posts the Short the day after, on a Saturday morning after a Friday', () => {
  expect(postTimes('2027-01-18')).toEqual({ youtube: '2027-01-18T17:00', short: '2027-01-19T17:00' });
  expect(postTimes('2027-01-29')).toEqual({ youtube: '2027-01-29T17:00', short: '2027-01-30T10:00' });
});
it('uploads at once without a date, and keeps a far date for later', () => {
  const now = new Date('2027-01-10T00:00:00Z');
  expect(stepFor(undefined, now)).toEqual({ when: 'now' });
  expect(stepFor('2027-01-18', now)).toEqual({ when: 'at', youtube: '2027-01-18T17:00', short: '2027-01-19T17:00' });
  expect(stepFor('2027-02-26', now)).toEqual({ when: 'later' });
  expect(stepFor('2027-01-08', now)).toEqual({ when: 'passed' });
});
it('takes lessons with a script and no video, those with a date first', () => {
  const scripted = ['which-has-more', 'talas-snack', 'shapes-around-us'];
  const waiting = waitingVideos(({ id }) => scripted.includes(id), ({ id }) => id === 'shapes-around-us', new Map([['talas-snack', '2027-01-18']]));
  expect(waiting.map(({ id }) => id)).toEqual(['talas-snack', 'which-has-more']);
});
it('gives files another name when a script changes', () => {
  expect(madeName('talas-snack', ['a', 'b'])).toMatch(/^talas-snack-[0-9a-f]{12}$/);
  expect(madeName('talas-snack', ['a', 'b'])).toBe(madeName('talas-snack', ['a', 'b']));
  expect(madeName('talas-snack', ['a', 'c'])).not.toBe(madeName('talas-snack', ['a', 'b']));
});
it('makes a lesson again by hand only when GitHub keeps no finished files for it', { timeout: 30_000 }, () => {
  const folder = mkdtempSync(join(tmpdir(), 'gh-'));
  try {
    const waiting = (...artifacts: object[]) => {
      writeFileSync(join(folder, 'gh'), `#!/bin/sh\necho '${JSON.stringify({ artifacts })}'\n`, { mode: 0o755 });
      return spawnSync('node', ['scripts/video.mjs', 'waiting', 'talas-snack'], { encoding: 'utf8', env: { ...process.env, PATH: `${folder}:${process.env.PATH}` } });
    };
    const kept = { expired: false, workflow_run: { head_repository_id: 1, repository_id: 1 } };
    expect(waiting(kept)).toMatchObject({ status: 1, stdout: '', stderr: expect.stringContaining('still keeps finished files') });
    expect(JSON.parse(waiting({ ...kept, expired: true }).stdout)).toEqual([{ lesson: 'talas-snack', name: expect.stringMatching(/^talas-snack-/) }]);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});
it('finds what the channel has,the newest of two with the same title', async () => {
  const item = (title: string, videoId: string, privacyStatus: string) => ({ snippet: { title, resourceId: { videoId } }, status: { privacyStatus } });
  let asked = '';
  const found = await channelVideos('token', (async (url: string) => { asked = url; return json({ items: [item('A', 'new', 'private'), item('B', 'b', 'public'), item('A', 'old', 'unlisted')] }); }) as unknown as typeof fetch);
  expect(asked).toContain(`playlistId=UU${channelId.slice(2)}`);
  expect(found.get('A')).toEqual({ id: 'new', privacy: 'private' });
});
it('picks only public videos for the playlists, also before a lesson\'s page names them', () => {
  const uploads = [
    { title: 'G', id: 'new-g', privacy: 'unlisted' }, { title: 'A', id: 'a', privacy: 'public' }, { title: 'B', id: 'b', privacy: 'private' }, { title: 'C', id: 'c', privacy: 'unlisted' },
    { title: 'Old title', id: 'd', privacy: 'public' }, { title: 'E', id: 'new-e', privacy: 'public' }, { title: 'E', id: 'unlisted-e', privacy: 'unlisted' }, { title: 'G', id: 'g', privacy: 'public' },
  ];
  const lessons = [{ id: 'just-public', title: 'A' }, { id: 'scheduled', title: 'B' }, { id: 'page-only', title: 'C', named: 'c' }, { id: 'renamed', title: 'New title', named: 'd' }, { id: 'replaced', title: 'E', named: 'unlisted-e' }, { id: 'no-video', title: 'F' }, { id: 'replaced-soon', title: 'G', named: 'g' }];
  expect([...publicVideos(lessons, uploads)]).toEqual([['just-public', 'a'], ['renamed', 'd'], ['replaced', 'new-e'], ['replaced-soon', 'g']]);
});
it('fills the playlists until YouTube\'s daily limit, and still tells the problems before it', { timeout: 30_000 }, () => {
  const folder = mkdtempSync(join(tmpdir(), 'playlists-'));
  try {
    const items = ['which-has-more', 'talas-snack'].map((id, i) => ({ snippet: { title: describeVideo(id, 'x', 'https://example.org', 'Mulat').snippet.title, resourceId: { videoId: `video-${i}` } }, status: { privacyStatus: 'public' } }));
    // `videos` is what happens when the script asks about each video, one after another.
    const fill = (...videos: ('broken' | 'limit')[]) => {
      writeFileSync(join(folder, 'youtube.mjs'), `const videos = ${JSON.stringify(videos)};
        const json = (body, status = 200) => new Response(JSON.stringify(body), { status });
        globalThis.fetch = async (url) => {
          if (url.includes('/token')) return json({ access_token: 'x' });
          if (url.includes('/channels?')) return json({ items: [{ id: '${channelId}', snippet: { title: 'Mulat' } }] });
          if (url.includes('/playlistItems?')) return json(${JSON.stringify({ items })});
          if (videos.shift() === 'broken') throw new TypeError('fetch failed');
          return json({ error: { message: 'Quota.', errors: [{ reason: 'quotaExceeded' }] } }, 403);
        };`);
      return spawnSync('node', ['--import', join(folder, 'youtube.mjs'), 'scripts/video.mjs', 'playlist', '--public'], { encoding: 'utf8', env: { ...process.env, YOUTUBE_SIGN_IN: '{"client":{"id":"x","secret":"x"},"token":"x"}' } });
    };
    expect(fill('limit')).toMatchObject({ status: 0, stdout: expect.stringContaining('The rest waits for the next run.') });
    expect(fill('broken', 'limit')).toMatchObject({ status: 1, stdout: expect.stringContaining('The rest waits for the next run.'), stderr: expect.stringMatching(/These need a look:\n- .*: fetch failed/) });
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});
it('knows YouTube\'s daily limit from other refusals', async () => {
  const refuse = (reason: string) => uploadVideo(new Uint8Array([1]), {} as never, 'token', (async () => json({ error: { message: 'No', errors: [{ reason }] } }, 400)) as unknown as typeof fetch);
  await expect(refuse('uploadLimitExceeded')).rejects.toBeInstanceOf(LimitReached);
  await expect(refuse('invalidTitle')).rejects.not.toBeInstanceOf(LimitReached);
});
it('asks for a sign-in that can add videos and not change them', () => {
  const asked = new URL(signInUrl({ id: 'x', secret: 'y' }, 'http://127.0.0.1:1', 'state', 'challenge', uploadScope)).searchParams.get('scope');
  expect(asked?.split(' ').map((one) => one.split('/').pop())).toEqual(['youtube.upload', 'youtube.readonly']);
});
