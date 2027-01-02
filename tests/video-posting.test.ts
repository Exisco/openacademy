import { spawnSync } from 'node:child_process';
import { chmodSync, cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { expect, it } from 'vitest';
import { madeName, postTimes, readDates, readIds, stepFor, waitingVideos } from '../src/lessons/video-posting';
import { addVideo, channelId, channelUploads, describeVideo, findVideos, LimitReached, newestVideo, publicVideos, signInUrl, uploadScope, uploadVideo, videoOf } from '../src/lessons/video-upload';

const json = (body: object, status = 200) => new Response(JSON.stringify(body), { status });

it('has dates that can be used in scripts/video-dates.json', () => {
  readDates(readFileSync('scripts/video-dates.json', 'utf8'));
});
it('has ids that can be used in scripts/video-ids.json', () => {
  readIds(readFileSync('scripts/video-ids.json', 'utf8'));
  expect(() => readIds('{"talas-snack": {"youtube": "https://youtu.be/x"}}')).toThrow('wrong line');
  expect(() => readIds('{"talas-snack": {"video": "the-video-1"}}')).toThrow('wrong line');
  expect(() => readIds('{"talas-snack": {"newer": ["the-video-1", "x"]}}')).toThrow('wrong line');
  // Earlier runs wrote only one newer video, without a list.
  expect(readIds('{"talas-snack": {"newer": "the-video-3"}}')).toEqual({ 'talas-snack': { newer: ['the-video-3'] } });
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
  const found = await channelUploads('token', (async (url: string) => { asked = url; return json({ items: [item('A', 'new', 'private'), item('B', 'b', 'public'), item('A', 'old', 'unlisted')] }); }) as unknown as typeof fetch);
  expect(asked).toContain(`playlistId=UU${channelId.slice(2)}`);
  expect(newestVideo(found, 'A')).toMatchObject({ id: 'new', privacy: 'private' });
  // Also when an earlier run wrote down the one that it replaces, but not when the list leaves the written one out.
  expect(newestVideo(found, 'A', { id: 'old', privacy: 'unlisted' })).toMatchObject({ id: 'new', privacy: 'private' });
  expect(newestVideo(found, 'A', { id: 'left-out', privacy: 'unlisted' })).toEqual({ id: 'left-out', privacy: 'unlisted' });
  expect(newestVideo(found, 'Renamed', { id: 'b', privacy: 'public' })).toMatchObject({ id: 'b' });
  expect(newestVideo(found, 'C')).toBeUndefined();
});
it('asks for more than 50 videos by id, and leaves out those that are gone', async () => {
  const ids = Array.from({ length: 51 }, (_, i) => `video-${i}`), sizes: number[] = [];
  const found = await findVideos(ids, 'token', (async (url: string) => {
    const asked = new URL(url).searchParams.get('id')!.split(',');
    sizes.push(asked.length);
    return json({ items: asked.filter((id) => id !== 'video-7').map((id) => ({ id, status: { privacyStatus: 'private' } })) });
  }) as unknown as typeof fetch);
  expect(sizes).toEqual([50, 1]);
  expect(found.size).toBe(50);
  expect(found.get('video-50')).toEqual({ id: 'video-50', privacy: 'private' });
});
it('knows a video that YouTube leaves out of its list, by the id that an earlier run wrote down', { timeout: 30_000 }, () => {
  const folder = mkdtempSync(join(tmpdir(), 'post-'));
  const lesson = 'src/content/lessons/grade-1/life-skills/talas-snack.md', ids = 'scripts/video-ids.json';
  const at = (path: string) => join(folder, path);
  const put = (path: string, text: string) => { mkdirSync(dirname(at(path)), { recursive: true }); writeFileSync(at(path), text); };
  try {
    for (const path of ['src/config/site.ts', 'scripts/full/kit.js', 'scripts/short/kit.js', 'scripts/thumbnail/look.css', 'scripts/full/talas-snack.js', 'scripts/short/talas-snack.js', 'scripts/thumbnail/talas-snack.html']) cpSync(path, at(path));
    // `privacy` is what YouTube says of the-video-1, or of each video, by id. `uploads` is its list of the channel's videos.
    const post = (main: object, branch: object | undefined, privacy?: string | Record<string, string>, named?: string, uploads: object[] = [], dates = {}) => {
      const byId = typeof privacy === 'string' ? { 'the-video-1': privacy } : privacy ?? {};
      put('scripts/video-dates.json', JSON.stringify(dates));
      const text = readFileSync(lesson, 'utf8').replace(/^(youtube|short): .*\n/gm, '');
      put(lesson, named ? addVideo(text, named) : text);
      put(ids, JSON.stringify(main));
      put('bin/gh', `#!/bin/sh\ncase "$*" in\n*artifacts*) echo '{"artifacts":[]}';;\n*) ${branch ? `echo '${JSON.stringify(branch)}'` : 'echo "gh: Not Found (HTTP 404)" >&2; exit 1'};;\nesac\n`);
      // Stands in for scripts/facebook.mjs, which the script runs on its own.
      put('bin/node', '#!/bin/sh\necho "Page: Mulat"\n');
      for (const name of ['gh', 'node']) chmodSync(at(`bin/${name}`), 0o755);
      put('youtube.mjs', `const json = (body) => new Response(JSON.stringify(body));
        globalThis.fetch = async (url, { method } = {}) => {
          if (url.includes('/token')) return json({ access_token: 'x' });
          if (url.includes('/channels?')) return json({ items: [{ id: '${channelId}', snippet: { title: 'Mulat' } }] });
          if (url.includes('/videos?')) return json({ items: Object.entries(${JSON.stringify(byId)}).filter(([id]) => url.includes(id)).map(([id, privacyStatus]) => ({ id, status: { privacyStatus } })) });
          if (method) throw new Error('Nothing may go up.');
          return json({ items: ${JSON.stringify(uploads)} });
        };`);
      return spawnSync(process.execPath, ['--import', at('youtube.mjs'), resolve('scripts/video.mjs'), 'post'], { cwd: folder, encoding: 'utf8', env: { ...process.env, PATH: `${at('bin')}:${process.env.PATH}`, YOUTUBE_SIGN_IN: '{"client":{"id":"x","secret":"x"},"token":"x"}' } });
    };
    const written = { 'talas-snack': { youtube: 'the-video-1' } };
    const page = () => videoOf(readFileSync(at(lesson), 'utf8'));
    expect(post(written, undefined, 'private')).toMatchObject({ status: 0, stderr: '' });
    expect(page()).toBeUndefined();
    expect(JSON.parse(readFileSync(at(ids), 'utf8'))).toEqual(written);
    // The id may still wait on the branch, and has to stay in the file there.
    expect(post({}, written, 'unlisted')).toMatchObject({ status: 0, stderr: '' });
    expect(page()).toBe('the-video-1');
    expect(JSON.parse(readFileSync(at(ids), 'utf8'))).toEqual(written);
    // Main may have renamed a lesson that the branch still names.
    expect(post({}, { ...written, 'no-such-lesson': { youtube: 'the-video-2' } }, 'unlisted')).toMatchObject({ status: 0, stderr: '' });
    expect(JSON.parse(readFileSync(at(ids), 'utf8'))).toEqual(written);
    // A lesson without an id may be the renamed one, so nothing goes up and the branch stays as it is.
    expect(post({}, { 'no-such-lesson': { youtube: 'the-video-2' } })).toMatchObject({ status: 1, stderr: expect.stringContaining('no-such-lesson (the-video-2)') });
    expect(JSON.parse(readFileSync(at(ids), 'utf8'))).toEqual({});
    // Ids that main already has under the new name are safe, so they stop nothing.
    expect(post(written, { 'no-such-lesson': { youtube: 'the-video-1' } }, 'private')).toMatchObject({ status: 0, stderr: '', stdout: expect.not.stringContaining("main doesn't know") });
    // A Short that only the old name has would go up twice.
    expect(post(written, { 'no-such-lesson': { short: 'the-short-1' } }, 'private', undefined, [], { 'talas-snack': '2027-01-18' })).toMatchObject({ status: 1, stderr: expect.stringContaining('no-such-lesson (the-short-1)') });
    // A newer video that is still private doesn't keep the one that plays off the page.
    const upload = (videoId: string, privacyStatus: string) => ({ snippet: { title: describeVideo('talas-snack', 'x', 'https://example.org', 'Mulat').snippet.title, resourceId: { videoId } }, status: { privacyStatus } });
    expect(post(written, undefined, 'public', undefined, [upload('the-video-3', 'private'), upload('the-video-1', 'public')])).toMatchObject({ status: 0, stderr: '', stdout: expect.stringMatching(/^::warning::talas-snack: .*the newer https:\/\/youtu\.be\/the-video-3 is still private/m) });
    const both = { 'talas-snack': { youtube: 'the-video-1', newer: ['the-video-3'] } };
    expect(page()).toBe('the-video-1');
    expect(JSON.parse(readFileSync(at(ids), 'utf8'))).toEqual(both);
    // While both are private, the one written down stays, because it may go public first. The newer one is written down too.
    expect(post(written, undefined, 'private', undefined, [upload('the-video-3', 'private'), upload('the-video-1', 'private')])).toMatchObject({ status: 0, stderr: '' });
    expect(page()).toBeUndefined();
    expect(JSON.parse(readFileSync(at(ids), 'utf8'))).toEqual(both);
    // Then the newer one takes the page once it plays, whichever of them YouTube's list leaves out.
    const replaced = { 'talas-snack': { youtube: 'the-video-3' } };
    for (const uploads of [[upload('the-video-3', 'public')], [upload('the-video-1', 'private')], []]) {
      expect(post(both, undefined, { 'the-video-1': 'private', 'the-video-3': 'public' }, undefined, uploads)).toMatchObject({ status: 0, stderr: '' });
      expect(page()).toBe('the-video-3');
      expect(JSON.parse(readFileSync(at(ids), 'utf8'))).toEqual(replaced);
    }
    // A third upload that is private doesn't hide the newer one that plays.
    expect(post(both, undefined, { 'the-video-1': 'private', 'the-video-3': 'public' }, undefined, [upload('the-video-4', 'private'), upload('the-video-3', 'public')])).toMatchObject({ status: 0, stderr: '' });
    expect(page()).toBe('the-video-3');
    expect(JSON.parse(readFileSync(at(ids), 'utf8'))).toEqual({ 'talas-snack': { youtube: 'the-video-3', newer: ['the-video-4'] } });
    // While all three are private, all stay written down, also once the older one is deleted.
    expect(post(both, undefined, { 'the-video-1': 'private', 'the-video-3': 'private' }, undefined, [upload('the-video-4', 'private'), upload('the-video-3', 'private'), upload('the-video-1', 'private')])).toMatchObject({ status: 0, stderr: '' });
    expect(page()).toBeUndefined();
    const three = { 'talas-snack': { youtube: 'the-video-1', newer: ['the-video-4', 'the-video-3'] } };
    expect(JSON.parse(readFileSync(at(ids), 'utf8'))).toEqual(three);
    expect(post(both, undefined, { 'the-video-3': 'private' }, undefined, [upload('the-video-4', 'private'), upload('the-video-3', 'private')])).toMatchObject({ status: 0, stderr: '' });
    expect(JSON.parse(readFileSync(at(ids), 'utf8'))).toEqual({ 'talas-snack': { youtube: 'the-video-3', newer: ['the-video-4'] } });
    // Then the third one is found by its id, also if the older one is deleted. Nothing shows that it is newer than the other, so a warning names that one.
    for (const older of [{ 'the-video-1': 'private' }, {}] as Record<string, string>[]) {
      expect(post(three, undefined, { ...older, 'the-video-3': 'private', 'the-video-4': 'public' })).toMatchObject({ status: 0, stderr: '', stdout: expect.stringMatching(/^::warning::talas-snack: its page gets https:\/\/youtu\.be\/the-video-4, but https:\/\/youtu\.be\/the-video-3 may be newer/m) });
      expect(page()).toBe('the-video-4');
      expect(JSON.parse(readFileSync(at(ids), 'utf8'))).toEqual(three);
    }
    // If the older one plays first, the warning names both newer ones.
    expect(post(three, undefined, { 'the-video-1': 'public', 'the-video-3': 'private', 'the-video-4': 'private' })).toMatchObject({ status: 0, stderr: '', stdout: expect.stringContaining('https://youtu.be/the-video-4 and https://youtu.be/the-video-3 may be newer') });
    expect(page()).toBe('the-video-1');
    expect(JSON.parse(readFileSync(at(ids), 'utf8'))).toEqual(three);
    // One that plays takes the page while YouTube's list leaves out the other newer one. That one may be its replacement, so a warning names it.
    expect(post(both, undefined, { 'the-video-1': 'private', 'the-video-3': 'private' }, undefined, [upload('the-video-2', 'unlisted'), upload('the-video-1', 'private')])).toMatchObject({ status: 0, stderr: '', stdout: expect.stringMatching(/^::warning::talas-snack: its page gets https:\/\/youtu\.be\/the-video-2, but https:\/\/youtu\.be\/the-video-3 may be newer/m) });
    expect(page()).toBe('the-video-2');
    const unsure = { 'talas-snack': { youtube: 'the-video-1', newer: ['the-video-2', 'the-video-3'] } };
    expect(JSON.parse(readFileSync(at(ids), 'utf8'))).toEqual(unsure);
    // It doesn't take the page by itself once it plays, unless the list shows that it is newer.
    const playing = { 'the-video-1': 'private', 'the-video-2': 'unlisted', 'the-video-3': 'public' };
    expect(post(unsure, undefined, playing)).toMatchObject({ status: 0, stderr: '', stdout: expect.stringContaining('https://youtu.be/the-video-3 may be newer') });
    expect(page()).toBe('the-video-2');
    expect(JSON.parse(readFileSync(at(ids), 'utf8'))).toEqual(unsure);
    expect(post(unsure, undefined, playing, undefined, [upload('the-video-3', 'public'), upload('the-video-2', 'unlisted')])).toMatchObject({ status: 0, stderr: '', stdout: expect.not.stringContaining('::warning::') });
    expect(page()).toBe('the-video-3');
    expect(JSON.parse(readFileSync(at(ids), 'utf8'))).toEqual(replaced);
    // Without the older one, nothing shows that an upload in the list isn't a replaced one.
    expect(post(both, undefined, { 'the-video-3': 'private' }, undefined, [upload('the-video-0', 'unlisted')])).toMatchObject({ status: 0, stderr: '' });
    expect(page()).toBeUndefined();
    expect(JSON.parse(readFileSync(at(ids), 'utf8'))).toEqual(replaced);
    // It is also known once the older one is deleted.
    expect(post(both, undefined, { 'the-video-3': 'private' })).toMatchObject({ status: 0, stderr: '' });
    expect(JSON.parse(readFileSync(at(ids), 'utf8'))).toEqual(replaced);
    // Once the newer one plays, it takes the page and is written down.
    expect(post(written, undefined, 'private', undefined, [upload('the-video-3', 'public'), upload('the-video-1', 'private')])).toMatchObject({ status: 0, stderr: '' });
    expect(page()).toBe('the-video-3');
    expect(JSON.parse(readFileSync(at(ids), 'utf8'))).toEqual(replaced);
    // An older one that isn't written down stays off the page, also once it plays.
    expect(post(written, replaced, 'unlisted', undefined, [upload('the-video-3', 'private'), upload('the-video-1', 'unlisted')])).toMatchObject({ status: 0, stderr: '' });
    expect(page()).toBeUndefined();
    expect(JSON.parse(readFileSync(at(ids), 'utf8'))).toEqual(replaced);
    // One that we didn't write down may be a replaced one, or another lesson's.
    expect(post({}, undefined, undefined, undefined, [upload('the-video-3', 'private'), upload('the-video-1', 'public')])).toMatchObject({ status: 0, stderr: '', stdout: expect.stringMatching(/^::warning::talas-snack: its page has no video yet, because https:\/\/youtu\.be\/the-video-3 is still private/m) });
    expect(page()).toBeUndefined();
    expect(post(written, undefined)).toMatchObject({ status: 1, stderr: expect.stringContaining('no finished files') });
    // Once the last page names its video, no id stays behind.
    expect(post(written, undefined, 'unlisted', 'the-video-1')).toMatchObject({ status: 0, stdout: expect.stringContaining('No video is waiting.') });
    expect(JSON.parse(readFileSync(at(ids), 'utf8'))).toEqual({});
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});
it('picks only public videos for the playlists, also before a lesson\'s page names them', () => {
  const uploads = [['G', 'g-later', 'private'], ['A', 'a', 'public'], ['B', 'b', 'private'], ['C', 'c', 'unlisted'], ['D', 'd', 'public'], ['E', 'e-new', 'public'], ['E', 'e-old', 'unlisted'], ['G', 'g', 'public']]
    .map(([title, id, privacy]) => ({ title, id, privacy }));
  const lessons = [
    { id: 'just-public', title: 'A' }, { id: 'scheduled', title: 'B' }, { id: 'page-only', title: 'C', named: 'c' }, { id: 'replaced', title: 'E', named: 'e-old' }, { id: 'replaced-later', title: 'G', named: 'g' },
    // The first of these had the title D when its video was made. The second has that title now, and no video.
    { id: 'renamed', title: 'New', named: 'd' }, { id: 'same-title', title: 'D' },
  ];
  expect([...publicVideos(lessons, uploads)]).toEqual([['just-public', 'a'], ['replaced', 'e-new'], ['replaced-later', 'g'], ['renamed', 'd']]);
});
it('fills the playlists, and leaves the rest for the next run after YouTube\'s daily limit', { timeout: 30_000 }, () => {
  const folder = mkdtempSync(join(tmpdir(), 'playlists-'));
  try {
    const upload = (id: string, videoId: string) => ({ snippet: { title: describeVideo(id, 'x', 'https://example.org', 'Mulat').snippet.title, resourceId: { videoId } }, status: { privacyStatus: 'public' } });
    const one = [upload('which-has-more', 'the-video-1')];
    const two = [upload('shapes-around-us', 'the-video-0'), ...one];
    const fill = (insert: string, uploads = one, lesson = '--public', privacyStatus = 'public') => {
      writeFileSync(join(folder, 'youtube.mjs'), `const json = (body, status = 200) => new Response(JSON.stringify(body), { status });
        globalThis.fetch = async (url, { method, body } = {}) => {
          if (url.includes('/token')) return json({ access_token: 'x' });
          if (url.includes('/channels?')) return json({ items: [{ id: '${channelId}', snippet: { title: 'Mulat' } }] });
          if (url.includes('/playlists?')) return json({ items: [{ id: 'list', snippet: { title: 'Grade 1 lessons | Mulat' } }] });
          if (method === 'POST') return ${insert};
          if (url.includes('playlistId=list')) return json({ items: [] });
          if (url.includes('/videos?')) return json({ items: [{ status: { privacyStatus: '${privacyStatus}' } }] });
          return json({ items: ${JSON.stringify(uploads)} });
        };`);
      return spawnSync('node', ['--import', join(folder, 'youtube.mjs'), 'scripts/video.mjs', 'playlist', lesson], { encoding: 'utf8', env: { ...process.env, YOUTUBE_SIGN_IN: '{"client":{"id":"x","secret":"x"},"token":"x"}' } });
    };
    expect(fill('json({})')).toMatchObject({ status: 0, stdout: expect.stringMatching(/^Added to "Grade 1 lessons \| Mulat": https:\/\/youtu.be\/the-video-1\n[^]*All 1 public/) });
    expect(fill("json({ error: { message: 'Quota.', errors: [{ reason: 'quotaExceeded' }] } }, 403)")).toMatchObject({ status: 0, stdout: expect.stringContaining('The rest waits for the next run.') });
    expect(fill("json({ error: { message: 'No.' } }, 400)")).toMatchObject({ status: 1, stderr: expect.stringContaining("isn't in it yet") });
    // A clear refusal stops only that lesson. After an unclear answer, the run ends.
    const first = (answer: string) => fill(`body.includes('the-video-0') ? ${answer} : json({})`, two);
    expect(first("json({ error: { message: 'No.' } }, 400)")).toMatchObject({ status: 1, stdout: expect.stringContaining('https://youtu.be/the-video-1'), stderr: expect.stringContaining('- shapes-around-us: YouTube refused: No.') });
    expect(first('json({}, 500)')).toMatchObject({ status: 1, stdout: '', stderr: expect.stringContaining('- shapes-around-us: YouTube refused: 500') });
    expect(first("Promise.reject(new TypeError('fetch failed'))")).toMatchObject({ status: 1, stdout: '', stderr: expect.stringMatching(/- shapes-around-us: fetch failed\n$/) });
    // For a lesson named here, only the video on its page counts, also when the list of uploads has another.
    const named = videoOf(readFileSync('src/content/lessons/grade-1/mathematics/which-has-more.md', 'utf8'));
    expect(fill('json({})', one, 'which-has-more')).toMatchObject({ status: 0, stdout: expect.stringContaining(`https://youtu.be/${named}`) });
    expect(fill('json({})', one, 'which-has-more', 'unlisted')).toMatchObject({ status: 1, stdout: '', stderr: expect.stringContaining(`https://youtu.be/${named} isn't public yet`) });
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
