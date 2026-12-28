import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { plannedLessons } from '../src/curriculum/catalogue';
import { accessToken, addToPlaylist, addVideo, channelId, checkChannel, describeVideo, finishSignIn, gradeOrder, hasVideo, kindOf, philippineTime, publishLater, publishTime, readClient, reschedule, scope, setPrivacy, setThumbnail, signInUrl, uploadVideo, videoId, videoOf } from '../src/lessons/video-upload';
import { fullScene, lastsWell, problemsOf, record, takeName, videoQueue, videoVoice, voiceBody, voiceRequest } from '../src/lessons/video-full';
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
    await expect(accessToken(client, 'old', reply({ error: 'invalid_grant' }, 400))).rejects.toThrow('npm run video -- login');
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
  const run = async (planId: string, ...answers: object[]) => {
    const asked: { url: string; method?: string; body: any }[] = [];
    const result = await addToPlaylist(planId, videos, 'Mulat', 'token', (async (url: string, init: RequestInit) => {
      asked.push({ url, method: init.method, body: init.body && JSON.parse(String(init.body)) });
      const answer = answers.shift()!;
      return answer instanceof Response ? answer : json(answer);
    }) as unknown as typeof fetch, async () => {});
    return { result, made: asked.filter(({ method }) => method === 'POST') };
  };
  const isPublic = { items: [{ status: { privacyStatus: 'public' } }] };
  const list = { id: 'list', snippet: { title: 'Grade 1 lessons | Mulat' } };
  const inside = (...ids: string[]) => ({ items: ids.map((videoId) => ({ snippet: { resourceId: { videoId } } })) });
  it('holds every lesson of the grade, one subject after another', () => {
    const order = gradeOrder('grade-1').map((id) => plannedLessons.find((plan) => plan.id === id)!);
    expect(order).toHaveLength(plannedLessons.filter((plan) => plan.level === 'grade-1').length);
    const changes = order.filter((plan, i) => plan.subject !== order[i - 1]?.subject);
    expect(changes).toHaveLength(new Set(order.map((plan) => plan.subject)).size);
  });
  it('is made for the first video', async () => {
    const { result, made } = await run(first, isPublic, { items: [] }, list, {});
    expect(result).toEqual({ title: 'Grade 1 lessons | Mulat', id: 'list', added: true });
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
  const parts = { kit: 'kit', puzzle: 'puzzle', look: file('scripts/thumbnail/look.css'), font: new Uint8Array([1]), mulat: file('public/mulat-face.svg'), siteName: 'Mulat', voice: videoVoice({}) };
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
    const parts = { kit: 'kit', lesson: 'lesson', mulat: readFileSync('public/mulat-face.svg', 'utf8'), siteName: 'Mulat', voice: videoVoice({}) };
    const site = JSON.parse(fullScene('which-has-more', parts).match(/^const SITE = (.*);\nkit\nlesson$/)![1]);
    expect(site).toMatchObject({ name: 'Mulat', spoken: 'Moolaht', voice: { phonon: 'Juniper' } });
    expect(Buffer.from(site.mulat, 'base64').toString()).toContain('viewBox="-8 -8 136 136"');
    expect(() => fullScene(plannedLessons.find((p) => p.language === 'fil')!.id, parts)).toThrow('only English');
  });
  const printed = 'voice Phonon Juniper\nbeat 1  0.30s  +1.00s  Words\nok';
  const good = { width: 1920, height: 1080, seconds: 50, volume: -20 };
  it('passes when the size, length, voice and warnings are fine', () => {
    expect(problemsOf('youtube', printed, good, 'Phonon Juniper')).toEqual([]);
    expect(problemsOf('short', printed, { width: 1080, height: 1920, seconds: 18, volume: -22 }, 'Phonon Juniper')).toEqual([]);
  });
  it('says what is wrong, also when the voice is missing', () => {
    expect(problemsOf('youtube', `${printed.replace('Phonon Juniper', 'Samantha')}\nWARN labels overlap: "A" and "B"`, { width: 1080, height: 1920, seconds: 90, volume: NaN }, 'Phonon Juniper'))
      .toEqual([expect.stringContaining('labels overlap'), expect.stringContaining('Samantha'), expect.stringContaining('1920 by 1080'), expect.stringContaining('90 seconds'), expect.stringContaining('silent')]);
  });
  it('speaks with ElevenLabs once its key and voice are set, and never puts the key in the scene', () => {
    const voice = videoVoice({ ELEVENLABS_API_KEY: 'a-key', ELEVENLABS_VOICE_ID: 'a-voice' });
    const scene = fullScene('which-has-more', { kit: 'kit', lesson: 'lesson', mulat: '', siteName: 'Mulat', voice });
    expect(scene).toContain('"eleven":{"voice":"a-voice"');
    expect(scene).not.toContain('a-key');
    expect(problemsOf('youtube', printed.replace('Phonon Juniper', 'ElevenLabs'), good, voice.name)).toEqual([]);
    expect(problemsOf('youtube', printed, good, voice.name)).toEqual([expect.stringContaining('not ElevenLabs')]);
    // GitHub gives an empty text for a secret that isn't there.
    expect(videoVoice({ ELEVENLABS_API_KEY: '', ELEVENLABS_VOICE_ID: '' }).name).toBe('Phonon Juniper');
    expect(() => videoVoice({ ELEVENLABS_API_KEY: 'a-key' })).toThrow('ELEVENLABS_VOICE_ID');
  });
  it('asks ElevenLabs without the key in the job that has the tool', () => {
    const voice = videoVoice({ ELEVENLABS_VOICE_ID: 'a-voice' });
    expect(voice.name).toBe('ElevenLabs');
    const { text, around } = voiceRequest({ ...voice.scene, gap: .5, beats: [{ say: 'One.' }, { say: '', dur: 2 }, { say: 'Two.' }] });
    const body = voiceBody(text);
    expect(JSON.parse(body)).toEqual({ text: 'One. Two.', model_id: 'eleven_multilingual_v2', voice_settings: { speed: 1.05 } });
    expect(around).toBeCloseTo(1.3 + 2 + 1);
    expect(takeName('a-voice', body)).toMatch(/^[0-9a-f]{12}\.json$/);
    expect(() => voiceRequest({ beats: [] })).toThrow('ELEVENLABS_VOICE_ID');
    for (const wrong of ['', 'a'.repeat(2001)]) expect(() => voiceBody(wrong)).toThrow('2000 characters');
  });
  it('asks ElevenLabs again when it is busy, and says what else went wrong', async () => {
    const ask = async (until: number, ...answers: (Response | Error)[]) => {
      const waits: number[] = [];
      const get = async () => {
        const answer = answers.shift()!;
        if (answer instanceof Error) throw answer;
        return answer;
      };
      const made = await record('a-voice', 'a-key', 'a-body', until, undefined, get as unknown as typeof fetch, async (ms) => { waits.push(ms); });
      return { ...made, waits };
    };
    const later = Date.now() + 60_000;
    const take = { alignment: { character_end_times_seconds: [1, 2.5] } };
    expect(await ask(later, json({}, 429), json({}, 503), json(take))).toEqual({ take: JSON.stringify(take), seconds: 2.5, waits: [20000, 5000] });
    // Other requests may keep it busy for minutes.
    const busy = (times: number) => Array.from({ length: times }, () => json({}, 429));
    expect((await ask(later, ...busy(19), json(take))).waits).toEqual(Array(19).fill(20000));
    await expect(ask(later, ...busy(20), json(take))).rejects.toThrow('answered 429');
    const once = [...busy(1), json(take)];
    expect((await record('a-voice', 'a-key', 'a-body', later, 1, (async () => once.shift()!) as unknown as typeof fetch, async () => {})).seconds).toBe(2.5);
    await expect(ask(later, json({}, 503), json({}, 503), json({}, 503), json({}, 503))).rejects.toThrow('answered 503');
    const broken = new Error('fetch failed');
    const cutOff = new Response(new ReadableStream({ start: (body) => body.error(new Error('terminated')) }));
    expect(await ask(later, cutOff, json(take))).toEqual({ take: JSON.stringify(take), seconds: 2.5, waits: [5000] });
    // Each may have been paid for.
    await expect(ask(later, broken, broken, json(take))).rejects.toThrow('didn\'t answer: fetch failed');
    // An answer that it is busy costs nothing, so it doesn't count as one of them.
    expect(await ask(later, json({}, 429), broken, json(take))).toEqual({ take: JSON.stringify(take), seconds: 2.5, waits: [20000, 5000] });
    await expect(ask(later, json({}, 429), broken, broken, json(take))).rejects.toThrow('didn\'t answer: fetch failed');
    await expect(ask(later, json({}, 401))).rejects.toThrow('answered 401');
    // The id of the voice is a secret.
    await expect(ask(later, json({ detail: 'The voice_id a-voice was not found' }, 404))).rejects.toThrow('The voice_id ELEVENLABS_VOICE_ID was not found');
    await expect(ask(later, json({ alignment: null }))).rejects.toThrow('without the times');
    await expect(ask(Date.now() - 1)).rejects.toThrow('no time left');
  });
  it('keeps an estimate away from the limits', () => {
    expect([lastsWell('youtube', 74.8), lastsWell('youtube', 74.8, 2), lastsWell('youtube', 31, 2), lastsWell('youtube', 60, 2)]).toEqual([true, false, false, true]);
  });
  const run = (env: Record<string, string>, ...args: string[]) => spawnSync(process.execPath, ['scripts/video.mjs', ...args], {
    encoding: 'utf8', env: { ...process.env, KHAN_EXPLAINER: '', ELEVENLABS_API_KEY: '', LESSON_VOICE: '', ELEVENLABS_VOICE_ID: 'a-voice', ...env },
  });
  /** Runs `speak` after this code, which takes the place of ElevenLabs. */
  const speakWith = (fake: string, ...args: string[]) => run({ ELEVENLABS_API_KEY: 'a-key', NODE_OPTIONS: `--import=data:text/javascript,${encodeURIComponent(fake)}` }, 'speak', ...args);
  /** Runs `speak` with readings of these lengths in place of ElevenLabs. */
  const speak = (lengths: number[], ...args: string[]) =>
    speakWith(`const lengths = ${JSON.stringify(lengths)}; globalThis.fetch = async () => new Response(JSON.stringify({ alignment: { character_end_times_seconds: [lengths.shift()] } }));`, ...args);
  const request = JSON.stringify({ youtube: { text: 'Video.', around: 0 }, short: { text: 'Short.', around: 0 } });
  it('keeps the reading that is furthest inside the limits, or least outside them', () => {
    const folder = mkdtempSync(join(tmpdir(), 'voice-'));
    try {
      writeFileSync(join(folder, 'shapes-around-us.request'), request);
      // A reading of 0 seconds fails, and the one before it is kept.
      for (const [lengths, best] of [[[74.9, 73.2, 73.4], 73.2], [[76, 95, 92], 76], [[120, 110, 115], 110], [[75.5, 0], 75.5]] as const) {
        expect(speak([...lengths, 20], folder, 'shapes-around-us').status).toBe(0);
        const kept = JSON.parse(readFileSync(join(folder, takeName('a-voice', voiceBody('Video.'))), 'utf8'));
        expect(kept.alignment.character_end_times_seconds).toEqual([best]);
      }
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  }, 20_000);
  it('pays again only for what is missing after the Short failed, and for all of a lesson that was recorded', () => {
    const folder = mkdtempSync(join(tmpdir(), 'voice-'));
    const kept = () => ['Video.', 'Short.'].map((text) => JSON.parse(readFileSync(join(folder, takeName('a-voice', voiceBody(text))), 'utf8')).alignment.character_end_times_seconds[0]);
    try {
      writeFileSync(join(folder, 'shapes-around-us.request'), request);
      expect(speak([50, 0], folder, 'shapes-around-us').status).toBe(1);
      const second = speak([20], folder, 'shapes-around-us');
      expect(second.status).toBe(0);
      expect(second.stdout).toContain('shapes-around-us: an earlier reading makes a video of about 50 seconds');
      expect(kept()).toEqual([50, 20]);
      expect(speak([60, 25], folder, 'shapes-around-us').status).toBe(0);
      expect(kept()).toEqual([60, 25]);
      // The readings that should be replaced don't come back after a failure.
      expect(speak([0], folder, 'shapes-around-us').status).toBe(1);
      expect(speak([45, 22], folder, 'shapes-around-us').status).toBe(0);
      expect(kept()).toEqual([45, 22]);
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  }, 20_000);
  it('records only the unfinished lessons when none is named', () => {
    const folder = mkdtempSync(join(tmpdir(), 'voice-'));
    const kept = (...texts: string[]) => texts.map((text) => JSON.parse(readFileSync(join(folder, takeName('a-voice', voiceBody(text))), 'utf8')).alignment.character_end_times_seconds[0]);
    try {
      writeFileSync(join(folder, 'shapes-around-us.request'), request);
      writeFileSync(join(folder, 'tell-the-time.request'), JSON.stringify({ youtube: { text: 'Other video.', around: 0 }, short: { text: 'Other Short.', around: 0 } }));
      expect(speak([50, 20], folder, 'shapes-around-us').status).toBe(0);
      expect(speak([40, 0], folder, 'tell-the-time').status).toBe(1);
      const spoken = speak([25], folder);
      expect(spoken.status).toBe(0);
      expect(spoken.stdout).toContain('shapes-around-us: already recorded');
      expect(kept('Video.', 'Short.', 'Other video.', 'Other Short.')).toEqual([50, 20, 40, 25]);
      expect(JSON.parse(readFileSync(join(folder, 'problems.json'), 'utf8'))).toEqual({});
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  }, 20_000);
  it('records three lessons at once', () => {
    const folder = mkdtempSync(join(tmpdir(), 'voice-'));
    const ids = ['which-has-more', 'shapes-around-us', 'tell-the-time', 'ordinal-numbers'];
    // 32.5 seconds are right for a video and for a Short.
    const fake = `
      let now = 0, most = 0;
      globalThis.fetch = async () => {
        most = Math.max(most, ++now);
        await new Promise((next) => setTimeout(next, 50));
        now--;
        return new Response(JSON.stringify({ alignment: { character_end_times_seconds: [32.5] } }));
      };
      process.on('exit', () => console.log('at once: ' + most));`;
    try {
      for (const id of ids) writeFileSync(join(folder, `${id}.request`), request);
      const spoken = speakWith(fake, folder, ...ids);
      expect(spoken.status).toBe(0);
      expect(spoken.stdout).toContain('at once: 3');
      for (const id of ids) expect(spoken.stdout.split(`${id}: reading 1 `)).toHaveLength(3);
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  }, 20_000);
  it('says and keeps why a video wasn\'t read again', () => {
    const folder = mkdtempSync(join(tmpdir(), 'voice-'));
    const reasons = () => JSON.parse(readFileSync(join(folder, 'shapes-around-us-reasons.json'), 'utf8'));
    try {
      writeFileSync(join(folder, 'shapes-around-us.request'), request);
      const spoken = speak([110, 0, 20], folder, 'shapes-around-us');
      const reason = 'The video wasn\'t read again: ElevenLabs sent a recording without the times of its words.';
      expect(spoken.status).toBe(0);
      expect(spoken.stderr).toContain(`shapes-around-us: ${reason}`);
      expect(reasons()).toEqual([reason]);
      speak([50, 20], folder, 'shapes-around-us');
      expect(reasons()).toEqual([]);
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  }, 20_000);
  it('never repeats a key that Node refuses to send', () => {
    const spoken = run({ ELEVENLABS_API_KEY: 'a-key\nand more' }, 'speak', tmpdir());
    expect(spoken.stderr).toContain('something else than a key');
    expect(spoken.stderr).not.toContain('and more');
  }, 20_000);
  it('keeps the problems of the lessons that aren\'t recorded again', () => {
    const folder = mkdtempSync(join(tmpdir(), 'voice-'));
    const problems = () => Object.keys(JSON.parse(readFileSync(join(folder, 'problems.json'), 'utf8')));
    try {
      for (const id of ['which-has-more', 'shapes-around-us']) writeFileSync(join(folder, `${id}.request`), JSON.stringify({ problem: 'circel is not defined' }));
      speak([], folder, 'which-has-more', 'shapes-around-us');
      expect(problems()).toEqual(['which-has-more', 'shapes-around-us']);
      writeFileSync(join(folder, 'which-has-more.request'), request);
      expect(speak([50, 20], folder, 'which-has-more').status).toBe(0);
      expect(problems()).toEqual(['shapes-around-us']);
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  }, 20_000);
  it('collects the words of the other lessons when one fails, and says when recording again helps', () => {
    const folder = mkdtempSync(join(tmpdir(), 'words-'));
    // In place of Khan Explainer's browser. Each page does the next of these, and 20 seconds pass at once.
    const fake = `
      const say = (text) => () => { globalThis.window = { sceneMeta: () => ({ eleven: {}, beats: [{ say: text }] }) }; };
      const pages = [
        () => new Promise(() => {}),
        say('a'.repeat(2001)),
        () => { crash(); throw new Error('browser has been closed'); },
        () => { globalThis.window = { sceneMeta: () => circel }; },
        say('Video.'), say('Short.'),
      ];
      const page = { on() {}, goto: async () => {}, addScriptTag: async () => pages.shift()(), evaluate: async (run) => run(), close: async () => {} };
      let crash;
      // A browser that crashed opens no more pages.
      exports.chromium = { launch: async () => {
        let works = true;
        crash = () => { works = false; };
        return { isConnected: () => works, newPage: async () => { if (!works) throw new Error('browser has been closed'); return page; }, close: async () => {} };
      } };
      const wait = setTimeout;
      globalThis.setTimeout = (run) => wait(run, 100);`;
    try {
      const tool = join(folder, 'scripts', 'node_modules', 'playwright');
      mkdirSync(tool, { recursive: true });
      writeFileSync(join(tool, 'index.js'), fake);
      for (const name of ['render.js', 'board.html']) writeFileSync(join(folder, 'scripts', name), '');
      const ids = ['tell-the-time', 'talas-snack', 'ordinal-numbers', 'roots-and-shoots', 'shapes-around-us'];
      const collected = run({ KHAN_EXPLAINER: folder }, 'words', join(folder, 'voice'), ...ids);
      expect(collected.stderr).toContain('tell-the-time: The video of "tell-the-time" didn\'t load within 20 seconds');
      expect(collected.status).toBe(0);
      const [endless, long, closed, mistake, good] = ids.map((id) => JSON.parse(readFileSync(join(folder, 'voice', `${id}.request`), 'utf8')));
      expect(endless.problem).toContain('a loop that never ends');
      expect(long.problem).toContain('2000 characters');
      expect(closed.problem).toContain('browser has been closed\nTo record it again');
      expect(mistake.problem).toContain('circel is not defined');
      for (const { problem } of [endless, long, mistake]) expect(problem).not.toContain('Re-run all jobs');
      expect([good.youtube.text, good.short.text]).toEqual(['Video.', 'Short.']);
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  }, 20_000);
  it('keeps the key from Khan Explainer when there are recordings', () => {
    const folder = mkdtempSync(join(tmpdir(), 'make-'));
    try {
      for (const name of ['scripts', 'voice']) mkdirSync(join(folder, name));
      writeFileSync(join(folder, 'scripts', 'render.js'), 'console.error(`the key is ${process.env.ELEVENLABS_API_KEY}`); process.exit(1);');
      const made = run({ KHAN_EXPLAINER: folder, TMPDIR: folder, LESSON_VOICE: join(folder, 'voice'), ELEVENLABS_API_KEY: 'a-key' }, 'make', 'shapes-around-us');
      expect(made.stderr).toContain('the key is undefined');
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  }, 20_000);
  it('stops before the drawing without a key or a recording, and says what was wrong with the script', () => {
    expect(run({}, 'make', 'shapes-around-us').stderr).toContain('also needs ELEVENLABS_API_KEY');
    expect(run({ LESSON_VOICE: tmpdir(), ELEVENLABS_VOICE_ID: '' }, 'make', 'shapes-around-us').stderr).toContain('also need ELEVENLABS_VOICE_ID');
    expect(run({ LESSON_VOICE: 'voise' }, 'make', 'shapes-around-us').stderr).toMatch(/^There is no folder at voise\./);
    const folder = mkdtempSync(join(tmpdir(), 'voice-'));
    try {
      writeFileSync(join(folder, 'shapes-around-us.request'), JSON.stringify({ problem: 'circel is not defined' }));
      writeFileSync(join(folder, 'no-such-lesson.request'), '{}');
      const spoken = run({ ELEVENLABS_API_KEY: 'a-key' }, 'speak', folder);
      expect(spoken.status).toBe(1);
      expect(spoken.stderr).toContain('circel is not defined');
      expect(spoken.stderr).not.toContain('no-such-lesson');
      expect(run({ LESSON_VOICE: folder }, 'make', 'shapes-around-us').stderr).toContain('wasn\'t recorded: circel is not defined');
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  }, 20_000);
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
