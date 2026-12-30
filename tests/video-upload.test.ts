import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { plannedLessons } from '../src/curriculum/catalogue';
import { accessToken, addToPlaylist, addVideo, channelId, checkChannel, describeVideo, finishSignIn, gradeOrder, hasVideo, kindOf, LimitReached, philippineTime, publishLater, publishTime, readClient, reschedule, scope, setPrivacy, setThumbnail, signInUrl, uploadVideo, videoId, videoOf, type Playlist } from '../src/lessons/video-upload';
import { fullScene, problemsOf, videoQueue } from '../src/lessons/video-full';
import { shortScene, soundTimes } from '../src/lessons/video-short';
import { thumbnailPage } from '../src/lessons/video-thumbnail';

const client = { id: 'an-id', secret: 'a-secret' };
const details = describeVideo('which-has-more', 'We tell **which** has more.', 'https://example.org', 'OpenAcademy');
const video = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
const place = 'https://upload.example/session';
const json = (body: object, status = 200) => new Response(JSON.stringify(body), { status });
const done = () => json({ id: 'AbCdEfGh123', snippet: { channelTitle: 'OpenAcademy' }, status: { privacyStatus: 'unlisted', selfDeclaredMadeForKids: true } });
const started = () => new Response(null, { status: 200, headers: { location: place } });

/** Answers each request in turn, and keeps what was asked. An Error stands for a broken connection. */
function youtube(...answers: (Response | Error)[]) {
  const asked: { url: string; range?: string; body: unknown }[] = [];
  const get = (async (url: string, init: RequestInit) => {
    asked.push({ url, range: new Headers(init.headers).get('content-range') ?? undefined, body: init.body });
    const answer = answers.shift()!;
    if (answer instanceof Error) throw answer;
    return answer;
  }) as unknown as typeof fetch;
  return { asked, send: () => uploadVideo(video, details, 'token', get, async () => {}) };
}

describe('what YouTube is told', () => {
  it('is unlisted, made for kids and playable on our pages', () => {
    expect(details.status).toEqual({ privacyStatus: 'unlisted', selfDeclaredMadeForKids: true, embeddable: true });
    expect(details.snippet.title).toBe('Which has more? | Grade 1 Mathematics | OpenAcademy');
    expect(details.snippet.description).toMatch(/^We tell which has more\.\n\n.*https:\/\/example\.org\/lessons\/which-has-more\/\n\n.*Mulat/);
  });
  it.each(plannedLessons.map((p) => p.id))('has a title that fits for %s', (id) => {
    for (const kind of ['youtube', 'short'] as const) {
      const { snippet } = describeVideo(id, 'x < y', 'https://example.org', 'OpenAcademy', kind);
      expect(snippet.title.length).toBeLessThanOrEqual(100);
      expect(snippet.title + snippet.description).not.toMatch(/[<>]/);
    }
  });
  it('is a Short when it is upright, and says so in the title', () => {
    expect([kindOf(1920, 1080, 57), kindOf(1080, 1920, 57), kindOf(1080, 1080, 180)]).toEqual(['youtube', 'short', 'short']);
    expect(() => kindOf(1080, 1920, 181)).toThrow('three minutes');
    const short = describeVideo('which-has-more', 'Text', 'https://example.org', 'OpenAcademy', 'short');
    expect(short.snippet.title).toBe('Which has more? | Grade 1 Mathematics #Shorts');
    expect(short.status).toEqual(details.status);
  });
});

describe('uploading', () => {
  it('sends the whole video once', async () => {
    const { asked, send } = youtube(started(), done());
    expect(await send()).toEqual({ id: 'AbCdEfGh123', channel: 'OpenAcademy', privacy: 'unlisted', madeForKids: true });
    expect(JSON.parse(asked[0].body as string)).toEqual(details);
    expect(asked[1]).toMatchObject({ url: place, range: 'bytes 0-9/10' });
  });
  it('goes on from where a broken connection stopped, without starting a second video', async () => {
    const { asked, send } = youtube(started(), new Error('broken'), new Response(null, { status: 308, headers: { range: 'bytes=0-3' } }), done());
    expect((await send()).id).toBe('AbCdEfGh123');
    expect(asked.map((a) => a.range)).toEqual([undefined, 'bytes 0-9/10', 'bytes */10', 'bytes 4-9/10']);
    expect([...(asked[3].body as Uint8Array)]).toEqual([5, 6, 7, 8, 9, 10]);
  });
  it('finds out that the video had arrived', async () => {
    const { asked, send } = youtube(started(), json({}, 503), done());
    expect((await send()).id).toBe('AbCdEfGh123');
    expect(asked).toHaveLength(3);
  });
  it('gives up in the end, and explains a refusal', async () => {
    await expect(youtube(started(), ...Array.from({ length: 6 }, () => new Error('broken'))).send()).rejects.toThrow('YouTube Studio');
    await expect(youtube(json({ error: { message: 'No', errors: [{ reason: 'youtubeSignupRequired' }] } }, 401)).send()).rejects.toThrow('no YouTube channel');
    await expect(youtube(json({ error: { message: 'Too many' } }, 403)).send()).rejects.toThrow('Too many');
  });
});

describe('signing in', () => {
  const reply = (body: object, status?: number) => (async () => json(body, status)) as unknown as typeof fetch;
  it('asks to manage videos, and lets you pick another account', () => {
    const asked = new URL(signInUrl(client, 'http://127.0.0.1:1234', 'state', 'challenge')).searchParams;
    expect(Object.fromEntries(asked)).toMatchObject({ scope, state: 'state', code_challenge_method: 'S256', access_type: 'offline', prompt: 'select_account consent' });
    expect(asked.has('client_secret')).toBe(false);
  });
  it('needs that permission, and says when to sign in again', async () => {
    expect(await finishSignIn(client, 'code', 'verifier', 'http://127.0.0.1:1', reply({ scope, refresh_token: 'lasting' }))).toBe('lasting');
    await expect(finishSignIn(client, 'code', 'verifier', 'http://127.0.0.1:1', reply({ scope: 'openid', refresh_token: 'lasting' }))).rejects.toThrow('no permission');
    await expect(accessToken(client, 'old', reply({ error: 'invalid_grant' }, 400))).rejects.toThrow(/npm run video -- login.*--for-playlists \(YOUTUBE_PLAYLIST_SIGN_IN\)/);
  });
  it('takes only the file of a desktop client', () => {
    expect(readClient('{"installed":{"client_id":"an-id","client_secret":"a-secret"}}')).toEqual(client);
    for (const file of ['{"web":{"client_id":"x","client_secret":"y"}}', 'not json']) expect(() => readClient(file)).toThrow('Desktop app');
  });
});

describe('the channel', () => {
  const answer = (body: object, status?: number) => (async () => json(body, status)) as unknown as typeof fetch;
  const signedInTo = (id: string, title: string) => answer({ items: [{ id, snippet: { title } }] });
  it('is ours, or the upload stops', async () => {
    expect(await checkChannel('token', signedInTo(channelId, 'OpenAcademy'))).toBe('OpenAcademy');
    await expect(checkChannel('token', signedInTo('UC-other', 'My channel'))).rejects.toThrow('"My channel" (UC-other)');
    await expect(checkChannel('token', answer({}))).rejects.toThrow('no YouTube channel');
  });
  it('asks for a new sign-in when the old one can\'t show it', async () => {
    await expect(checkChannel('token', answer({ error: { errors: [{ reason: 'insufficientPermissions' }] } }, 403))).rejects.toThrow('login');
  });
});

describe('the thumbnail', () => {
  it('has the look for the grade, with the title and the grade in words', () => {
    const page = (id: string) => thumbnailPage(id, '<i>picture</i>', 'file:///repo', '<svg/>');
    expect(page('which-has-more')).toMatch(/<body class="early">\n<h1>Which has more\?<\/h1>\n<main><i>picture<\/i><\/main>\n<footer>Grade 1 Mathematics</);
    expect(page('kinds-of-angles')).toContain('<body class="middle">');
    expect(page('equivalent-ratios')).toContain('<body class="upper">');
  });
  it('goes on the right video, and says what to do when YouTube refuses', async () => {
    let asked = '';
    const answer = (status: number, body: object) => (async (url: string) => { asked = url; return json(body, status); }) as unknown as typeof fetch;
    await setThumbnail('AbCdEfGh123', video, 'token', answer(200, {}));
    expect(asked).toMatch(/thumbnails\/set\?videoId=AbCdEfGh123$/);
    await expect(setThumbnail('AbCdEfGh123', video, 'token', answer(403, { error: { message: 'Forbidden' } }))).rejects.toThrow('youtube.com/verify');
    await expect(setThumbnail('AbCdEfGh123', new Uint8Array(2_000_001), 'token', answer(200, {}))).rejects.toThrow('2 MB');
  });
});

describe('a scheduled video', () => {
  it('is private until its time, which is Philippine time', () => {
    const at = publishTime('2026-12-28T17:00', new Date('2026-12-26T12:00:00Z'));
    expect(publishLater(details, at)).toEqual({ ...details, status: { ...details.status, privacyStatus: 'private', publishAt: '2026-12-28T09:00:00.000Z' } });
  });
  it('needs a full time that has not passed', () => {
    for (const given of ['', '2026-12-28', '2026-13-28T17:00', 'Monday']) expect(() => publishTime(given)).toThrow('Philippine time');
    expect(() => publishTime('2026-12-28T17:00', new Date('2026-12-28T09:00:00Z'))).toThrow('has passed');
  });
  it('is not made public early', async () => {
    const answers = [json({ items: [{ status: { privacyStatus: 'private', publishAt: '2026-12-28T09:00:00Z' } }] })];
    await expect(setPrivacy('AbCdEfGh123', 'public', 'token', (async () => answers.shift()!) as unknown as typeof fetch)).rejects.toThrow('scheduled');
  });
  const move = async (...statuses: object[]) => {
    const asked: RequestInit[] = [];
    await reschedule('AbCdEfGh123', new Date('2026-12-30T09:00:00Z'), 'token', (async (_: string, init: RequestInit) => {
      asked.push(init);
      const status = statuses.shift()!;
      return json(init.method === 'PUT' ? { status } : { items: [{ status }] });
    }) as unknown as typeof fetch);
    return asked;
  };
  const scheduled = { privacyStatus: 'private', publishAt: '2026-12-31T09:00:00Z', selfDeclaredMadeForKids: true, embeddable: true };
  it('moves to another time and keeps its other settings', async () => {
    const [, change] = await move(scheduled, { ...scheduled, publishAt: '2026-12-30T09:00:00Z' });
    expect(JSON.parse(String(change.body))).toEqual({ id: 'AbCdEfGh123', status: { ...scheduled, publishAt: '2026-12-30T09:00:00.000Z' } });
    expect(philippineTime(new Date('2026-12-30T09:00:00Z'))).toBe('Wed, 30 Dec 2026, 17:00');
  });
  it('is the only kind that can move, and YouTube has to confirm the time', async () => {
    await expect(move({ privacyStatus: 'public', selfDeclaredMadeForKids: true })).rejects.toThrow("isn't scheduled");
    await expect(move(scheduled, scheduled)).rejects.toThrow('should be scheduled for');
  });
});

describe('a grade\'s playlist', () => {
  const [first, second, third] = gradeOrder('grade-1');
  const videos = new Map([[first, 'video-of-1-'], [second, 'video-of-2-'], [third, 'video-of-3-']]);
  const run = (planId: string, ...answers: object[]) => runWith(new Map(), planId, ...answers);
  const runWith = async (lists: Map<string, Playlist>, planId: string, ...answers: object[]) => {
    const asked: { url: string; method?: string; body: any }[] = [];
    const result = await addToPlaylist(planId, videos, 'Mulat', 'token', lists, (async (url: string, init: RequestInit) => {
      asked.push({ url, method: init.method, body: init.body && JSON.parse(String(init.body)) });
      const answer = answers.shift()!;
      if (answer instanceof Error) throw answer;
      return answer instanceof Response ? answer : json(answer);
    }) as unknown as typeof fetch, async () => {});
    return { result, asked, made: asked.filter(({ method }) => method === 'POST') };
  };
  const isPublic = { items: [{ status: { privacyStatus: 'public' } }] };
  const list = { id: 'list', snippet: { title: 'Grade 1 lessons | Mulat' } };
  const inside = (...ids: string[]) => ({ items: ids.map((videoId) => ({ id: `item-${videoId}`, snippet: { title: `Title of ${videoId}`, resourceId: { videoId } } })) });
  it('holds every lesson of the grade, one subject after another', () => {
    const order = gradeOrder('grade-1').map((id) => plannedLessons.find((plan) => plan.id === id)!);
    expect(order).toHaveLength(plannedLessons.filter((plan) => plan.level === 'grade-1').length);
    const changes = order.filter((plan, i) => plan.subject !== order[i - 1]?.subject);
    expect(changes).toHaveLength(new Set(order.map((plan) => plan.subject)).size);
  });
  it('is made for the first video', async () => {
    const { result, made } = await run(first, isPublic, { items: [] }, list, {});
    expect(result).toEqual({ title: 'Grade 1 lessons | Mulat', id: 'list', added: true, removed: [] });
    expect(made.map(({ body }) => body)).toEqual([
      { snippet: { title: 'Grade 1 lessons | Mulat' }, status: { privacyStatus: 'public' } },
      { snippet: { playlistId: 'list', position: 0, resourceId: { kind: 'youtube#video', videoId: 'video-of-1-' } } },
    ]);
  });
  it('keeps the order of the lessons, also when YouTube gives it in pages', async () => {
    const { made } = await run(second, isPublic, { items: [], nextPageToken: 'more' }, { items: [list] }, inside('video-of-1-', 'video-of-3-'), {});
    expect(made.map(({ body }) => body.snippet.position)).toEqual([1]);
    expect((await run(third, isPublic, { items: [list] }, inside('video-of-1-'), {})).made[0].body.snippet.position).toBe(1);
  });
  it('tries again when a new playlist refuses its first video, but never adds it twice', async () => {
    const refused = () => new Response(JSON.stringify({ error: { message: 'Requested entity already exists' } }), { status: 409 });
    const again = await run(first, isPublic, { items: [] }, list, refused(), inside(), {});
    expect(again.result.added).toBe(true);
    expect(again.made).toHaveLength(3);
    const there = await run(first, isPublic, { items: [] }, list, refused(), inside('video-of-1-'));
    expect(there.result.added).toBe(true);
    expect(there.made).toHaveLength(2);
    await expect(run(first, isPublic, { items: [list] }, inside(), refused(), inside(), refused(), inside(), refused(), inside(), refused())).rejects.toThrow("isn't in it yet");
  });
  it('is looked up and made once in a run, because YouTube can show it late', async () => {
    const lists = new Map<string, Playlist>();
    const named = (title: string) => ({ items: [{ snippet: { title }, status: { privacyStatus: 'public' } }] });
    await runWith(lists, first, named('One'), { items: [] }, list, {});
    await runWith(lists, third, named('Three'), {});
    const { asked, made } = await runWith(lists, second, named('Two'), {});
    expect(asked).toHaveLength(2);
    expect(made[0].body.snippet).toMatchObject({ playlistId: 'list', position: 1 });
  });
  it('is read again after a change without a clear answer, because the change may have arrived', async () => {
    for (const lost of [new TypeError('fetch failed'), json({}, 503)]) {
      const lists = new Map<string, Playlist>();
      await expect(runWith(lists, first, isPublic, { items: [list] }, inside('video-of-3-'), lost)).rejects.toThrow();
      const { made } = await runWith(lists, second, isPublic, inside('video-of-1-', 'video-of-3-'), {});
      expect(made.map(({ body }) => body.snippet.position)).toEqual([1]);
    }
  });
  it('is not made a second time in a run when the answer was lost', async () => {
    const lists = new Map<string, Playlist>();
    await expect(runWith(lists, first, isPublic, { items: [] }, new TypeError('fetch failed'))).rejects.toThrow('fetch failed');
    await expect(runWith(lists, second, isPublic, { items: [] })).rejects.toThrow('may have made the playlist');
    expect((await runWith(lists, second, isPublic, { items: [list] }, inside('video-of-1-'), {})).made[0].body.snippet).toMatchObject({ playlistId: 'list', position: 1 });
  });
  it('loses the video that a new one replaced, also when the new one is there already', async () => {
    const named = { items: [{ snippet: { title: 'Title of old-video-1' }, status: { privacyStatus: 'public' } }] };
    const { result, asked } = await run(first, named, { items: [list] }, inside('old-video-1', 'video-of-2-'), {}, {});
    expect(result).toMatchObject({ added: true, removed: ['old-video-1'] });
    expect(asked.at(-1)).toMatchObject({ method: 'DELETE', url: expect.stringMatching(/playlistItems\?id=item-old-video-1$/) });
    expect((await run(first, named, { items: [list] }, inside('old-video-1', 'video-of-1-'), {})).result).toMatchObject({ added: false, removed: ['old-video-1'] });
  });
  it('waits for another day after YouTube\'s daily limit', async () => {
    const full = json({ error: { message: 'Quota', errors: [{ reason: 'quotaExceeded' }] } }, 403);
    await expect(run(first, isPublic, { items: [list] }, inside(), full)).rejects.toBeInstanceOf(LimitReached);
  });
  it('takes a video once, and only a public one', async () => {
    const { result, made } = await run(first, isPublic, { items: [list] }, inside('video-of-1-'));
    expect(result.added).toBe(false);
    expect(made).toEqual([]);
    await expect(run(first, { items: [{ status: { privacyStatus: 'private' } }] })).rejects.toThrow("isn't public yet");
  });
});

describe('a replaced video', () => {
  it('becomes unlisted and stays made for kids', async () => {
    const asked: RequestInit[] = [];
    const status = { privacyStatus: 'unlisted', selfDeclaredMadeForKids: true };
    const answers = [json({ items: [{ status: { ...status, privacyStatus: 'public' } }] }), json({ status })];
    await setPrivacy('AbCdEfGh123', 'unlisted', 'token', (async (_: string, init: RequestInit) => { asked.push(init); return answers.shift()!; }) as unknown as typeof fetch);
    expect(JSON.parse(String(asked[1].body))).toMatchObject({ id: 'AbCdEfGh123', status });
  });
  it('is named by its address or its id', () => {
    for (const given of ['AbCdEfGh-_3', 'https://youtu.be/AbCdEfGh-_3', 'https://www.youtube.com/watch?v=AbCdEfGh-_3&t=1', 'https://www.youtube.com/shorts/AbCdEfGh-_3'])
      expect(videoId(given)).toBe('AbCdEfGh-_3');
    expect(() => videoId('which-has-more')).toThrow('address or id');
  });
});

describe('the Short', () => {
  const file = (path: string) => readFileSync(path, 'utf8');
  const parts = { kit: 'kit', puzzle: 'puzzle', look: file('scripts/thumbnail/look.css'), font: new Uint8Array([1]), mulat: file('public/mulat-face.svg'), siteName: 'Mulat' };
  const look = (id: string) => JSON.parse(shortScene(id, parts).match(/^const LOOK = (.*);\nkit\npuzzle$/)![1]);
  it('has the lesson\'s name, and the colors of its thumbnail', () => {
    expect(look('which-has-more')).toMatchObject({ title: 'Which has more?', lesson: 'Grade 1 Mathematics', back: '#ffce3d', text: '#08286e', site: 'Mulat', siteSpoken: 'Moolaht', voice: { phonon: 'Juniper' } });
    expect(look('kinds-of-angles').back).toBe('#0c8577');
    expect(Buffer.from(look('which-has-more').mulat, 'base64').toString()).toContain('viewBox="-8 -8 136 136"');
  });
  it('refuses a lesson that the voice can\'t speak', () => {
    const filipino = plannedLessons.find((p) => p.language === 'fil')!;
    expect(() => shortScene(filipino.id, parts)).toThrow('only English');
  });
  it('ticks through the pause and chimes on the answer', () => {
    const printed = [0.3, 1.65, 4.17, 7.39, 9.19, 10.87, 12.39, 14.91].map((at, i) => `beat ${i + 1}  ${at}s  +1.00s  Words`).join('\n');
    expect(soundTimes(`voice Phonon Juniper\n${printed}\nok`)).toEqual({ ticks: [4.17, 5.17, 6.17], chime: 10.87 });
    expect(() => soundTimes('beat 1  0.30s')).toThrow('8 beats');
  });
});

describe('the full video', () => {
  it('gets the site\'s name for the board, how to say it, and Mulat\'s face', () => {
    const parts = { kit: 'kit', lesson: 'lesson', mulat: readFileSync('public/mulat-face.svg', 'utf8'), siteName: 'Mulat' };
    const site = JSON.parse(fullScene('which-has-more', parts).match(/^const SITE = (.*);\nkit\nlesson$/)![1]);
    expect(site).toMatchObject({ name: 'Mulat', spoken: 'Moolaht', voice: { phonon: 'Juniper' } });
    expect(Buffer.from(site.mulat, 'base64').toString()).toContain('viewBox="-8 -8 136 136"');
    expect(() => fullScene(plannedLessons.find((p) => p.language === 'fil')!.id, parts)).toThrow('only English');
  });
  const printed = 'voice Phonon Juniper\nbeat 1  0.30s  +1.00s  Words\nok';
  const good = { width: 1920, height: 1080, seconds: 50, volume: -20 };
  it('passes when the size, length, voice and warnings are fine', () => {
    expect(problemsOf('youtube', printed, good)).toEqual([]);
    expect(problemsOf('short', printed, { width: 1080, height: 1920, seconds: 18, volume: -22 })).toEqual([]);
  });
  it('says what is wrong, also when the voice is missing', () => {
    expect(problemsOf('youtube', `${printed.replace('Phonon Juniper', 'Samantha')}\nWARN labels overlap: "A" and "B"`, { width: 1080, height: 1920, seconds: 90, volume: NaN }))
      .toEqual([expect.stringContaining('labels overlap'), expect.stringContaining('Samantha'), expect.stringContaining('1920 by 1080'), expect.stringContaining('90 seconds'), expect.stringContaining('silent')]);
    expect(problemsOf('youtube', printed, { ...good, seconds: NaN })).toEqual(['it lasts NaN seconds, not 30 to 75']);
  });
  it('is made without our keys and sign-ins, and with the other variables', { timeout: 30_000 }, () => {
    const folder = mkdtempSync(join(tmpdir(), 'khan-'));
    try {
      mkdirSync(join(folder, 'scripts'));
      writeFileSync(join(folder, 'scripts', 'render.js'), 'console.error("saw " + Object.keys(process.env).join(" ")); process.exitCode = 1;');
      const { stderr } = spawnSync('node', ['scripts/video.mjs', 'short', 'which-has-more', 'scripts/short/kit.js'], {
        encoding: 'utf8', env: { ...process.env, TMPDIR: folder, KHAN_EXPLAINER: folder, CHROME: 'x', ELEVENLABS_API_KEY: 'x', YOUTUBE_SIGN_IN: 'x', FACEBOOK_SIGN_IN: 'x', GH_TOKEN: 'x', GITHUB_TOKEN: 'x', CLAUDE_CODE_OAUTH_TOKEN: 'x' },
      });
      const seen = stderr.match(/saw (.*)/)![1].split(' ');
      expect(seen).toEqual(expect.arrayContaining(['CHROME', 'KHAN_EXPLAINER']));
      for (const secret of ['ELEVENLABS_API_KEY', 'YOUTUBE_SIGN_IN', 'FACEBOOK_SIGN_IN', 'GH_TOKEN', 'GITHUB_TOKEN', 'CLAUDE_CODE_OAUTH_TOKEN']) expect(seen).not.toContain(secret);
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  });
  it('spreads the next videos over the subjects, and leaves out what the voice can\'t speak', () => {
    const queue = videoQueue(() => true, (plan) => plan.subject === 'mathematics' && plan.level === 'grade-1');
    expect(queue.every((plan) => plan.language === 'en')).toBe(true);
    expect(queue.slice(0, 3).map((plan) => plan.subject)).not.toContain('mathematics');
    expect(videoQueue((plan) => plan.id === 'which-has-more', () => false).map((plan) => plan.id)).toEqual(['which-has-more']);
  });
});

describe('making a video public', () => {
  const had = { privacyStatus: 'unlisted', embeddable: true, license: 'youtube', publicStatsViewable: true, madeForKids: true, uploadStatus: 'processed' };
  const publish = async (...answers: Response[]) => {
    const asked: RequestInit[] = [];
    await setPrivacy('AbCdEfGh123', 'public', 'token', (async (_: string, init: RequestInit) => { asked.push(init); return answers.shift()!; }) as unknown as typeof fetch);
    return asked;
  };
  it('changes who can see it and keeps the rest, since YouTube resets what is left out', async () => {
    const asked = await publish(json({ items: [{ status: had }] }), json({ status: { privacyStatus: 'public', selfDeclaredMadeForKids: true } }));
    expect(asked[1].method).toBe('PUT');
    expect(JSON.parse(asked[1].body as string)).toEqual({
      id: 'AbCdEfGh123',
      status: { privacyStatus: 'public', selfDeclaredMadeForKids: true, embeddable: true, license: 'youtube', publicStatsViewable: true },
    });
  });
  it('says so when it did not work', async () => {
    await expect(publish(json({ items: [] }))).rejects.toThrow('no video');
    await expect(publish(json({ items: [{ status: had }] }), json({ status: had }))).rejects.toThrow('YouTube Studio');
    await expect(publish(json({ error: { errors: [{ reason: 'insufficientPermissions' }] } }, 403))).rejects.toThrow('npm run video -- login');
  });
});

it('names the video in the lesson and changes nothing else', () => {
  const lesson = readFileSync('src/content/lessons/grade-1/mathematics/count-to-100.md', 'utf8');
  const added = addVideo(lesson, '-bCdEfGh_23');
  expect([hasVideo(lesson), hasVideo(added)]).toEqual([false, true]);
  expect([videoOf(lesson), videoOf(added)]).toEqual([undefined, '-bCdEfGh_23']);
  expect(added.replace('youtube: "-bCdEfGh_23"\n', '')).toBe(lesson);
  const both = addVideo(added, 'ShortShort1', 'short');
  expect([videoOf(both), videoOf(both, 'short'), hasVideo(added, 'short')]).toEqual(['-bCdEfGh_23', 'ShortShort1', false]);
  expect(() => addVideo(lesson, 'short')).toThrow('short');
});
