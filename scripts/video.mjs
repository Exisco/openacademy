// Uploads a lesson's video to YouTube and names it in the lesson. docs/MAINTAINING.md has the setup, under "Upload a lesson video".
// The sign-in is kept outside this repository, in a file that only you can read.
import { execFile, spawnSync } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { homedir, tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { siteAddress } from '../src/config/address.ts';
import { getPlannedLesson, plannedLessons } from '../src/curriculum/catalogue.ts';
import { parseParts } from '../src/lessons/format.ts';
import { accessToken, addToPlaylist, addVideo, channelVideos, checkChannel, describeVideo, findVideo, finishSignIn, hasVideo, kindOf, lessonFile, LimitReached, philippineTime, publishLater, publishTime, readClient, reschedule, scope, setPrivacy, setThumbnail, signInUrl, Stop, uploadScope, uploadVideo, videoId, videoOf } from '../src/lessons/video-upload.ts';
import { checkVoice, fullScene, lastsWell, problemsOf, record, secondsInside, takeName, takeSeconds, videoQueue, videoVoice, voiceBody, voiceRequest } from '../src/lessons/video-full.ts';
import { madeName, readDates, stepFor, waitingVideos } from '../src/lessons/video-posting.ts';
import { shortScene, soundTimes } from '../src/lessons/video-short.ts';
import { thumbnailPage } from '../src/lessons/video-thumbnail.ts';

const help = `npm run video -- <command>

  login <client file>        Sign in to YouTube, once. The file comes from Google Cloud: see docs/MAINTAINING.md
  login --for-github         Make a second sign-in that can only add videos, and copy it for GitHub's secret YOUTUBE_SIGN_IN. For a Mac
  next [<how many>]          List the lessons that should get a video next
  make <lesson>              Make the lesson's video, Short and thumbnail, check them, and save two pictures to look at.
                             Needs the lesson's files in scripts/full, scripts/short and scripts/thumbnail, and all that the commands below need
  words <folder> <lesson>... Save what ElevenLabs should read for each lesson. Needs its voice, and not its key
  speak <folder> [<lesson>...]  Have ElevenLabs read it, or only these lessons, and save the recordings there. Needs the key, and runs no
                             other tool or package. make then uses them, without the key, if LESSON_VOICE names the folder and
                             ELEVENLABS_VOICE_ID the voice. If a lesson couldn't be recorded, run this again on the same folder without
                             naming lessons: it pays only for what is missing. A finished lesson that you name is recorded and paid for
                             anew. For the workflow "Lesson video"
  waiting --since <commit>   Print the lessons whose video GitHub should make because their scripts changed since then, as JSON.
  waiting <lesson>           Print that lesson the same way. For the workflow "Lesson video"
  watch <folder> <lesson>... Join the finished files in a folder into watch.mp4 there: each lesson's thumbnail, video and Short
  post [--dry-run]           Upload the finished videos of merged lessons, once each. For the workflow "Post lesson videos"
  watermark <video>          Save a copy with Mulat in the corner, next to the video. Needs ffmpeg
  short <lesson> <js>        Make the lesson's Short from a puzzle: see scripts/short. Needs ffmpeg, and Khan Explainer in KHAN_EXPLAINER
  upload <lesson> <video> [<short>]  Upload a video, its upright Short or both, as unlisted and made for kids, and add them to the lesson
  upload <lesson> <video> --at <time>  Upload one file as private, and have YouTube make it public at that Philippine time,
                             such as 2026-12-28T17:00
  reschedule <video> <time>  Move a scheduled video to another Philippine time
  status <video>...          Say whether each video is public, unlisted or private, and when a scheduled one goes public
  publish <lesson>           Make the lesson's video and Short public
  playlist <lesson>...       Put public lesson videos in their grade's playlist, subject by subject
  unlist <video>...          Take replaced videos off the channel's page, by address or id. Their links still work
  thumbnail <lesson> <html>  Make a thumbnail from a picture, in the look for the lesson's grade. Needs Chrome
  use-thumbnail <lesson> <png>  Put a thumbnail on the lesson's video on YouTube
  show <lesson>              Show the titles and descriptions that the video and Short would get. Uploads nothing

For example: npm run video -- upload which-has-more ~/Movies/which-has-more-watermark.mp4 which-has-more-short.mp4`;

// site.ts needs Vite, which plain Node doesn't have, so read the name as text.
const siteName = readFileSync('src/config/site.ts', 'utf8').match(/name: '([^']+)'/)[1];
const saved = join(homedir(), '.config', 'openacademy', 'youtube.json');

function readLesson(id) {
  let plan;
  try {
    plan = getPlannedLesson(id);
  } catch {
    throw new Stop(`There is no lesson "${id}". Use the last part of its address, such as which-has-more.`);
  }
  const path = lessonFile(plan);
  if (!existsSync(path)) throw new Stop(`The lesson "${id}" isn't written yet.`);
  const text = readFileSync(path, 'utf8');
  const body = text.slice(text.indexOf('\n---', 3) + 4);
  return { path, text, details: (kind) => describeVideo(id, parseParts(body).objective, siteAddress, siteName, kind) };
}

/** Used by both the video and its Short, so they sound the same. */
const voice = () => videoVoice(process.env);

const names = { youtube: 'video', short: 'Short' };

/** Whether a file is a lesson's video or its Short, from its shape. */
function kindOfFile(file) {
  if (!existsSync(file)) throw new Stop(`There is no file at ${file}.`);
  const asked = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', file], { encoding: 'utf8' });
  if (asked.error?.code === 'ENOENT') throw new Stop('This needs ffmpeg. On a Mac: brew install ffmpeg');
  const { streams: [picture] = [], format } = JSON.parse(asked.stdout || '{}');
  if (!picture) throw new Stop(`${file} isn't a video.`);
  return kindOf(picture.width, picture.height, Number(format.duration));
}

const read = (path) => readFileSync(path, 'utf8');

function ffmpeg(problem, ...options) {
  const made = spawnSync('ffmpeg', ['-v', 'error', ...options], { encoding: 'utf8' });
  if (made.error?.code === 'ENOENT') throw new Stop('This needs ffmpeg. On a Mac: brew install ffmpeg');
  if (made.status !== 0) throw new Stop(`ffmpeg ${problem}: ${made.stderr}`);
}

/** ElevenLabs reads the same words at another pace each time, once at 90 seconds in place of 66. Each reading is paid for, so it gets this many. */
const READINGS = 3;
/** `speak` only estimates how long the video will last, so it aims this many seconds inside the limits. */
const MARGIN = 2;
/** How many lessons `speak` records at once. ElevenLabs refuses more requests at the same time than the plan allows, also from two runs together, and then `record` waits. */
const TOGETHER = 3;
const again = 'To record it again on GitHub, choose "Re-run all jobs". "Re-run failed jobs" uses the same recordings.';
/**
 * Where `speak` keeps why it stopped before a reading of the right length, for `make` to say if the video has the wrong one.
 * It is there only once the whole lesson is recorded.
 */
const reasonsName = (id) => `${id}-reasons.json`;

/** One of Khan Explainer's own files. */
function khanFile(name) {
  const file = join(process.env.KHAN_EXPLAINER ?? '', 'scripts', name);
  if (!process.env.KHAN_EXPLAINER || !existsSync(file)) throw new Stop('This needs Khan Explainer (https://github.com/haiderfarooq3/khan-explainer). Put the path of its folder in KHAN_EXPLAINER.');
  return resolve(file);
}

const fullSceneOf = (id) => fullScene(id, { kit: read('scripts/full/kit.js'), lesson: read(`scripts/full/${id}.js`), mulat: read('public/mulat-face.svg'), siteName, voice: voice() });
const shortSceneOf = (id, puzzle) => shortScene(id, {
  kit: read('scripts/short/kit.js'), puzzle: read(puzzle), look: read('scripts/thumbnail/look.css'),
  font: readFileSync('src/assets/fonts/andika-latin-700-normal.woff2'), mulat: read('public/mulat-face.svg'), siteName, voice: voice(),
});

/** Has Khan Explainer make a video from a scene. Gives the video, and what was printed. */
function render(id, name, scene, readings = READINGS) {
  const { ELEVENLABS_API_KEY: key, LESSON_VOICE: recordings } = process.env;
  if (voice().name === 'ElevenLabs' && !key && !recordings) throw new Stop('ElevenLabs also needs ELEVENLABS_API_KEY. Set both, or neither for the free voice.');
  // Without it, the free voice would take over without a word.
  if (recordings && voice().name !== 'ElevenLabs') throw new Stop('The recordings in LESSON_VOICE also need ELEVENLABS_VOICE_ID, the voice that read them.');
  if (recordings && !existsSync(recordings)) throw new Stop(`There is no folder at ${recordings}. Put the folder that \`speak\` filled in LESSON_VOICE.`);
  const unread = recordings && join(recordings, 'problems.json');
  const problem = unread && existsSync(unread) && JSON.parse(read(unread))[id];
  if (problem) throw new Stop(`"${id}" wasn't recorded: ${problem}`);
  const khan = khanFile('render.js');
  // Kept, because Khan Explainer saves the voice there and speaks only new lines again.
  const work = join(tmpdir(), 'openacademy-videos', id, name);
  mkdirSync(work, { recursive: true });
  if (recordings) cpSync(recordings, join(work, '.voice'), { recursive: true });
  writeFileSync(join(work, `${name}.js`), scene);
  // With recordings, it gets no key, so it can't pay for a new reading.
  const env = recordings ? { ...process.env, ELEVENLABS_API_KEY: undefined } : process.env;
  const made = spawnSync('node', [khan, `${name}.js`, `${name}.mp4`], { cwd: work, encoding: 'utf8', env });
  if (made.status !== 0) throw new Stop(`Khan Explainer couldn't make the video: ${made.stderr || made.stdout}`);
  console.log(made.stdout);
  const video = join(work, `${name}.mp4`), { seconds } = measure(video);
  // Recordings from `speak` stay the same, so trying again wouldn't help.
  if (readings > 1 && key && !recordings && !lastsWell(name === 'short' ? 'short' : 'youtube', seconds)) {
    console.log(`This reading lasts ${Math.round(seconds)} seconds, so ElevenLabs reads it again.`);
    rmSync(join(work, '.voice'), { recursive: true, force: true });
    return render(id, name, scene, readings - 1);
  }
  return { video, printed: made.stdout };
}

/** What a scene tells about itself, read the same way as in Khan Explainer's render.js. `openBrowser` gives a browser that works. */
async function readScene(openBrowser, name, scene) {
  const mistakes = [];
  let page, timer;
  try {
    page = await (await openBrowser()).newPage();
    page.on('pageerror', (error) => mistakes.push(String(error)));
    await page.goto(pathToFileURL(khanFile('board.html')).href);
    const load = async () => {
      await page.addScriptTag({ content: `(() => {\n${scene}\n})();` });
      return page.evaluate(async () => {
        try { return { meta: await window.sceneMeta() }; } catch (error) { return { mistake: String(error) }; }
      });
    };
    // Playwright itself would wait forever for a loop that never ends.
    const late = new Promise((_, stop) => {
      timer = setTimeout(() => stop(new Stop(`${name} didn't load within 20 seconds. Its script may have a loop that never ends.`)), 20_000);
    });
    const { meta, mistake } = await Promise.race([load(), late]);
    if (mistake) mistakes.push(mistake);
    if (!meta) throw new Stop(`${name} has a mistake in its script. ${mistakes.join(' ')}`.trim());
    return meta;
  } catch (error) {
    // Anything else is trouble with the browser, which often passes.
    throw error instanceof Stop ? error : new Stop(`${error.message}\n${again}`);
  } finally {
    clearTimeout(timer);
    // Not waited for, because a page that hangs may be slow to close.
    page?.close().catch(() => {});
  }
}

/** Puts Mulat in the corner. Our videos are 1920 by 1080, and the picture is sized for that. It sits above YouTube's own bar. */
function addWatermark(file, copy) {
  const place = '[1]format=rgba,colorchannelmixer=aa=0.7[mark];[0][mark]overlay=W-w-40:H-h-80,format=yuv420p';
  ffmpeg("couldn't add the watermark", '-y', '-i', file, '-i', 'scripts/video-watermark.png', '-filter_complex', place, '-c:v', 'libx264', '-crf', '16', '-c:a', 'copy', '-movflags', '+faststart', copy);
}

/** The size, length and average volume of a video. */
function measure(file) {
  const { streams: [{ width, height }], format } = JSON.parse(spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', file], { encoding: 'utf8' }).stdout);
  const heard = spawnSync('ffmpeg', ['-i', file, '-vn', '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
  return { width, height, seconds: Number(format.duration), volume: Number(heard.match(/mean_volume: (-?[\d.]+)/)?.[1]) };
}

async function signedIn() {
  // GitHub gives the sign-in as a secret.
  if (process.env.YOUTUBE_SIGN_IN) {
    const { client, token } = JSON.parse(process.env.YOUTUBE_SIGN_IN);
    return accessToken(client, token);
  }
  if (!existsSync(saved)) throw new Stop('Sign in first: npm run video -- login <client file>');
  const { client, token } = JSON.parse(readFileSync(saved, 'utf8'));
  return accessToken(client, token);
}

/** Chrome, wherever it is. CHROME names another one. */
const browser = () => [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/opt/pw-browsers/chromium', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((path) => path && existsSync(path));

function show({ snippet }) {
  console.log(`Title: ${snippet.title}\n\n${snippet.description}\n`);
}

const scripts = (id) => [`scripts/full/${id}.js`, `scripts/short/${id}.js`, `scripts/thumbnail/${id}.html`];

/** The lessons whose video is written, and isn't on the lesson's page yet. */
function waiting(dates) {
  return waitingVideos((plan) => existsSync(lessonFile(plan)) && scripts(plan.id).every((file) => existsSync(file)), (plan) => hasVideo(read(lessonFile(plan))), dates);
}

/** What GitHub calls the finished files of a lesson. A change to its scripts, or to the kits, gives another name. */
const madeAs = (id) => madeName(id, [...scripts(id), 'scripts/full/kit.js', 'scripts/short/kit.js', 'scripts/thumbnail/look.css'].map(read));

const gh = (...args) => {
  const asked = spawnSync('gh', ['api', ...args], { maxBuffer: 256 * 1024 * 1024 });
  if (asked.status !== 0) throw new Stop(`GitHub refused: ${asked.stderr ?? asked.error}`);
  return asked.stdout;
};

/** The finished files that GitHub keeps under a name. Ones made for someone else's copy of the repository don't count. */
function findMade(name) {
  const { artifacts } = JSON.parse(gh(`repos/${process.env.GITHUB_REPOSITORY}/actions/artifacts?per_page=100&name=${name}`));
  return artifacts.find(({ expired, workflow_run: run }) => !expired && run.head_repository_id === run.repository_id);
}

const commands = {
  async login(file) {
    const forGitHub = file === '--for-github';
    if (forGitHub) file = undefined;
    const wanted = forGitHub ? uploadScope : scope;
    if (!file && !existsSync(saved)) throw new Stop('Name the JSON file that you downloaded from Google Cloud.');
    if (file && !existsSync(file)) throw new Stop(`There is no file at ${file}.`);
    const client = file ? readClient(readFileSync(file, 'utf8')) : JSON.parse(readFileSync(saved, 'utf8')).client;
    const state = randomBytes(24).toString('base64url');
    const verifier = randomBytes(48).toString('base64url');
    // Google sends the browser back to this computer, so nobody has to copy a code.
    const server = createServer();
    await new Promise((ready) => server.listen(0, '127.0.0.1', ready));
    const redirect = `http://127.0.0.1:${server.address().port}`;
    const address = signInUrl(client, redirect, state, createHash('sha256').update(verifier).digest('base64url'), wanted);
    console.log(`Sign in, and pick the channel for lesson videos. If your browser doesn't open, go to:\n\n${address}\n`);
    execFile(process.platform === 'darwin' ? 'open' : 'xdg-open', [address], () => {});
    const code = await new Promise((resolve, reject) => {
      server.on('request', (request, answer) => {
        const said = new URL(request.url, redirect).searchParams;
        if (said.get('state') !== state) return answer.writeHead(404).end();
        answer.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', Connection: 'close' }).end('You can close this page and go back to the terminal.');
        if (said.get('code')) resolve(said.get('code'));
        else reject(new Stop('The sign-in was cancelled.'));
      });
    }).finally(() => server.close());
    const token = await finishSignIn(client, code, verifier, redirect, fetch, wanted);
    const channel = await checkChannel(await accessToken(client, token));
    if (forGitHub) {
      const copied = spawnSync('pbcopy', { input: JSON.stringify({ client, token }) });
      if (copied.status !== 0) throw new Stop('The sign-in could not be copied, because this needs a Mac. Nothing was saved.');
      console.log(`Signed in to ${channel}. The sign-in is on your clipboard and nowhere else. Paste it as the secret YOUTUBE_SIGN_IN on GitHub, then copy something else.`);
      return;
    }
    mkdirSync(dirname(saved), { recursive: true, mode: 0o700 });
    writeFileSync(saved, JSON.stringify({ client, token }), { mode: 0o600 });
    chmodSync(saved, 0o600);
    console.log(`Signed in to ${channel}. This is kept in ${saved}, which only you can read.${file ? ` You can delete ${file} now.` : ''}`);
  },

  watermark(file) {
    if (!file) throw new Stop('Name the video file.');
    if (kindOfFile(file) === 'short') throw new Stop('A Short needs no watermark, because Mulat is already in it.');
    const copy = `${file.slice(0, file.length - extname(file).length)}-watermark.mp4`;
    if (existsSync(copy)) throw new Stop(`${copy} is already there. Move it away first.`);
    addWatermark(file, copy);
    console.log(`Saved ${copy}`);
  },

  short(id, file) {
    if (!id || !file) throw new Stop('Name the lesson and the file with the puzzle. scripts/short has examples.');
    readLesson(id);
    if (!existsSync(file)) throw new Stop(`There is no file at ${file}.`);
    const short = resolve(`${id}-short.mp4`);
    const { video, printed } = render(id, 'short', shortSceneOf(id, file));
    const { ticks, chime } = soundTimes(printed);
    const at = (seconds) => `adelay=${Math.round(seconds * 1000)}`;
    const sounds = [
      'aevalsrc=0.22*sin(2*PI*880*t)*exp(-28*t):d=0.3:s=48000,asplit=3[x][y][z]',
      ...ticks.map((time, i) => `[${'xyz'[i]}]${at(time)}[tick${i}]`),
      `aevalsrc=0.14*(sin(2*PI*1047*t)+sin(2*PI*1568*t))*exp(-5*t):d=0.9:s=48000,${at(chime)}[chime]`,
      '[0:a]aformat=sample_rates=48000:channel_layouts=mono[voice]',
      '[voice][tick0][tick1][tick2][chime]amix=inputs=5:normalize=0:duration=first,alimiter=limit=0.95[sound]',
    ].join(';');
    ffmpeg("couldn't add the sounds", '-y', '-i', video, '-filter_complex', sounds, '-map', '0:v', '-map', '[sound]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', short);
    console.log(`Saved ${short}`);
    return printed;
  },

  next(many = '3') {
    const lesson = (plan) => existsSync(lessonFile(plan)) && readFileSync(lessonFile(plan), 'utf8');
    const queue = videoQueue(lesson, (plan) => hasVideo(lesson(plan)));
    console.log(`${queue.length} lessons in English have no video yet. Next:`);
    for (const plan of queue.slice(0, Number(many))) console.log(`- ${plan.id}, "${plan.title}": ${lessonFile(plan)}`);
  },

  make(id) {
    if (!id) throw new Stop('Name the lesson.');
    readLesson(id);
    checkVoice(id);
    const files = { full: `scripts/full/${id}.js`, short: `scripts/short/${id}.js`, thumbnail: `scripts/thumbnail/${id}.html` };
    const missing = Object.values(files).filter((file) => !existsSync(file));
    if (missing.length) throw new Stop(`Write these first: ${missing.join(', ')}. The other files beside them are examples.`);
    const video = resolve(`${id}-video.mp4`), short = resolve(`${id}-short.mp4`);

    const full = render(id, 'full', fullSceneOf(id));
    addWatermark(full.video, video);
    console.log(`Saved ${video}`);
    const shortPrinted = commands.short(id, files.short);
    commands.thumbnail(id, files.thumbnail);

    // Khan Explainer keeps a picture of the board after each line, beside its sheet.
    const boards = (printed) => join(dirname(printed.match(/^sheet (.*)$/m)[1]), 'b%03d.jpg');
    const lines = full.printed.match(/^beat /gm).length;
    ffmpeg("couldn't make the picture to check", '-y', '-i', boards(full.printed), '-vf', `scale=480:-1,tile=4x${Math.ceil(lines / 4)}:padding=6:color=white`, '-frames:v', '1', resolve(`${id}-check-video.jpg`));
    ffmpeg("couldn't make the picture to check", '-y', '-i', boards(shortPrinted), '-i', resolve(`${id}-thumbnail.png`), '-filter_complex',
      '[0]scale=240:-1,tile=8x1[short];[1]split[a][b];[a]scale=1152:-1[big];[b]scale=168:-1,pad=768:648:300:276[small];[big][small]hstack[thumb];[short][thumb]vstack', '-frames:v', '1', resolve(`${id}-check-short.jpg`));

    const made = { youtube: measure(video), short: measure(short) };
    const problems = [
      ...problemsOf('youtube', full.printed, made.youtube, voice().name).map((problem) => `Video: ${problem}`),
      ...problemsOf('short', shortPrinted, made.short, voice().name).map((problem) => `Short: ${problem}`),
    ];
    const reread = process.env.LESSON_VOICE && Object.keys(made).some((kind) => !lastsWell(kind, made[kind].seconds));
    const kept = reread && join(process.env.LESSON_VOICE, reasonsName(id));
    const reasons = kept && existsSync(kept) ? JSON.parse(read(kept)) : [];
    if (problems.length) throw new Stop(`\nFix these and run it again:\n- ${problems.join('\n- ')}${reread ? `\n${['The length depends on the recording.', ...reasons, again].join('\n')}` : ''}`);
    console.log(`\nThe sizes, lengths, voice and text are fine. Now look at ${id}-check-video.jpg (the board after each line) and ${id}-check-short.jpg (the Short and the thumbnail).`);
  },

  async words(folder, ...ids) {
    if (!folder || !ids.length) throw new Stop('Name a folder, and the lessons.');
    mkdirSync(folder, { recursive: true });
    const { chromium } = createRequire(khanFile('render.js'))('playwright');
    let browser, good = 0;
    // After a crash, the next lesson gets a new one.
    const openBrowser = async () => {
      if (!browser?.isConnected()) browser = await chromium.launch();
      return browser;
    };
    try {
      for (const id of ids) {
        let request = {};
        // A mistake in one lesson is kept for its own `make`, so the others still get their videos.
        try {
          readLesson(id);
          for (const [kind, scene] of [['youtube', fullSceneOf(id)], ['short', shortSceneOf(id, `scripts/short/${id}.js`)]]) {
            request[kind] = voiceRequest(await readScene(openBrowser,`The ${names[kind]} of "${id}"`, scene));
            // Here, because recording it again wouldn't help.
            voiceBody(request[kind].text);
          }
          good++;
        } catch (error) {
          request = { problem: error.message };
          console.error(`${id}: ${error.message}`);
        }
        writeFileSync(join(folder, `${id}.request`), JSON.stringify(request));
      }
    } finally {
      await browser?.close();
    }
    if (!good) throw new Stop('No lesson is ready to be recorded.');
  },

  async speak(folder, ...ids) {
    const { ELEVENLABS_VOICE_ID: speaker } = process.env, key = process.env.ELEVENLABS_API_KEY?.trim();
    if (!folder || !key || !speaker) throw new Stop('Name the folder that `words` filled, and set ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID.');
    // Node would repeat such a key in its error message, and the messages are kept where others can read them.
    if (!/^[\w-]+$/.test(key)) throw new Stop('ELEVENLABS_API_KEY holds something else than a key, such as a space or a second line.');
    // The files come from a job that runs other people's packages, so a file for anything but a lesson with scripts is never sent.
    const lessons = ids.length ? ids : readdirSync(folder).filter((name) => name.endsWith('.request')).map((name) => name.slice(0, -'.request'.length))
      .filter((id) => scripts(id).every((file) => existsSync(file)));
    // GitHub stops the job after 15 minutes, and then nothing would be kept.
    const until = Date.now() + 10 * 60_000;
    const problems = {}, list = join(folder, 'problems.json');
    const earlier = existsSync(list) ? JSON.parse(read(list)) : {};
    // Lessons that aren't recorded this time keep their problems.
    const others = Object.entries(earlier).filter(([id]) => !lessons.includes(id));
    const there = new Set(readdirSync(folder));
    // Shared, so each lesson is recorded once.
    const queue = lessons.values();
    const work = async () => {
      for (const id of queue) {
        try {
          const request = JSON.parse(read(join(folder, `${id}.request`)));
          if (request.problem) { problems[id] = request.problem; continue; }
          const texts = Object.keys(names).map((kind) => {
            const body = voiceBody(request[kind]?.text);
            return { kind, body, around: request[kind]?.around, take: takeName(speaker, body) };
          });
          const finished = there.has(reasonsName(id));
          if (finished && !ids.length && texts.every(({ take }) => there.has(take))) {
            console.log(`${id}: already recorded. To record it anew, name it.`);
            continue;
          }
          // A finished lesson that is named is recorded anew. Its old readings go first, so that none is taken for a new one if this fails.
          const anew = finished && ids.length > 0;
          if (anew) for (const { take } of texts) rmSync(join(folder, take), { force: true });
          rmSync(join(folder, reasonsName(id)), { force: true });
          const reasons = [];
          for (const { kind, body, around, take } of texts) {
            const file = join(folder, take);
            // How long the best reading so far lasts. Any reading is better than none.
            // One from a time when the rest of the lesson failed is paid for, so it counts.
            let kept = !anew && there.has(take) ? takeSeconds(read(file)) + around : Infinity;
            if (kept !== Infinity) console.log(`${id}: an earlier reading makes a ${names[kind]} of about ${Math.round(kept)} seconds`);
            for (let reading = 1; reading <= READINGS && !lastsWell(kind, kept, MARGIN); reading++) {
              let made;
              try {
                // With a reading that will do, a better one isn't worth a long wait.
                made = await record(speaker, key, body, until, lastsWell(kind, kept) ? 1 : undefined);
              } catch (error) {
                // An earlier reading may still do, even if its estimate is outside the limits. `make` measures the video.
                if (kept === Infinity) throw error;
                const reason = `The ${names[kind]} wasn't read again: ${error.message}`;
                console.error(`${id}: ${reason}`);
                reasons.push(reason);
                break;
              }
              const seconds = made.seconds + around;
              console.log(`${id}: reading ${reading} makes a ${names[kind]} of about ${Math.round(seconds)} seconds`);
              if (secondsInside(kind, seconds) <= secondsInside(kind, kept)) continue;
              writeFileSync(file, made.take);
              kept = seconds;
            }
          }
          // Also without any, because this file says that the lesson is finished.
          writeFileSync(join(folder, reasonsName(id)), JSON.stringify(reasons));
        } catch (error) {
          problems[id] = `${error.message}\n${again}`;
        }
      }
    };
    await Promise.all(Array.from({ length: TOGETHER }, work));
    // Only the `make` of these lessons stops. The recordings of the others are paid for, so this fails only if there are none.
    writeFileSync(list, JSON.stringify({ ...Object.fromEntries(others), ...problems }));
    const said = Object.entries(problems).map(([id, problem]) => `${id}: ${problem}`).join('\n');
    if (Object.keys(problems).length === lessons.length) throw new Stop(`No lesson was recorded.\n${said}`);
    if (said) console.error(said);
  },

  waiting(id, main) {
    if (id === '--since') {
      // Videos of merged lessons may be on YouTube already, and wait there for their day.
      const changed = spawnSync('git', ['diff', '--name-only', main, 'HEAD', '--', 'scripts/full', 'scripts/short', 'scripts/thumbnail'], { encoding: 'utf8' });
      if (changed.status !== 0) throw new Stop(`git couldn't compare with ${main}: ${changed.stderr}`);
      const files = changed.stdout.split('\n');
      const lessons = waiting(readDates(read('scripts/video-dates.json'))).filter((plan) => scripts(plan.id).some((file) => files.includes(file)));
      return console.log(JSON.stringify(lessons.map((plan) => ({ lesson: plan.id, name: madeAs(plan.id) })).filter(({ name }) => !findMade(name))));
    }
    if (id) {
      readLesson(id);
      return console.log(JSON.stringify([{ lesson: id, name: madeAs(id) }]));
    }
    throw new Stop('Name a lesson, or --since and a commit.');
  },

  watch(folder, ...ids) {
    if (!folder || !ids.length) throw new Stop('Name the folder with the finished files, and the lessons.');
    const fit = 'scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:-1:-1,setsar=1,fps=30,format=yuv420p';
    const parts = ids.flatMap((id) => [
      ['-loop', '1', '-t', '2', '-i', join(folder, `${id}-thumbnail.png`), '-f', 'lavfi', '-t', '2', '-i', 'anullsrc=r=48000:cl=stereo'],
      ['-i', join(folder, `${id}-video.mp4`)],
      ['-i', join(folder, `${id}-short.mp4`)],
    ]);
    const work = mkdtempSync(join(tmpdir(), 'watch-'));
    try {
      const names = parts.map((input, i) => {
        const name = join(work, `${i}.mp4`);
        ffmpeg("couldn't join the videos", '-y', ...input, '-map', '0:v', '-map', input.includes('lavfi') ? '1:a' : '0:a', '-vf', fit, '-af', 'aresample=48000,aformat=channel_layouts=stereo', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-c:a', 'aac', '-shortest', name);
        return name;
      });
      writeFileSync(join(work, 'list.txt'), names.map((name) => `file '${name}'\n`).join(''));
      ffmpeg("couldn't join the videos", '-y', '-f', 'concat', '-safe', '0', '-i', join(work, 'list.txt'), '-c', 'copy', '-movflags', '+faststart', join(folder, 'watch.mp4'));
    } finally {
      rmSync(work, { recursive: true, force: true });
    }
    console.log(`Saved ${join(folder, 'watch.mp4')}`);
  },

  async post(flag) {
    const dryRun = flag === '--dry-run';
    const dates = readDates(read('scripts/video-dates.json'));
    const lessons = waiting(dates);
    // Also on a day without videos, so that a sign-in that stopped working shows before it's needed.
    const access = dryRun ? undefined : await signedIn();
    if (access) {
      console.log(`Channel: ${await checkChannel(access)}`);
      const page = spawnSync('node', ['scripts/facebook.mjs', 'check'], { encoding: 'utf8' });
      if (page.status !== 0) throw new Stop(`Facebook's sign-in doesn't work: ${page.stderr}`);
      console.log(page.stdout.trim());
    }
    if (!lessons.length) return console.log('No video is waiting.');
    const there = access ? await channelVideos(access) : new Map();
    const problems = [], uploaded = [];
    let full = false;
    for (const { id } of lessons) {
      const step = stepFor(dates.get(id));
      const lesson = readLesson(id);
      const details = { youtube: lesson.details('youtube'), short: lesson.details('short') };
      // YouTube's own list says what is done, so running this again never makes a second copy.
      const missing = (dates.has(id) ? ['youtube', 'short'] : ['youtube']).filter((kind) => !there.has(details[kind].snippet.title));
      const work = mkdtempSync(join(tmpdir(), 'post-'));
      try {
        if (!missing.length || full) continue;
        if (step.when === 'later') { console.log(`${id}: goes up nearer its date, ${dates.get(id)}.`); continue; }
        if (step.when === 'passed') throw new Stop(`its date, ${dates.get(id)}, has passed. Give it another in scripts/video-dates.json, or take its line out to have it unlisted.`);
        const made = findMade(madeAs(id));
        if (!made) throw new Stop('GitHub has no finished files for its scripts as they are now. Open a pull request that touches them, and watch the new video.');
        writeFileSync(join(work, 'made.zip'), gh(`repos/${process.env.GITHUB_REPOSITORY}/actions/artifacts/${made.id}/zip`));
        if (spawnSync('unzip', ['-q', join(work, 'made.zip'), '-d', work]).status !== 0) throw new Stop("its finished files couldn't be opened.");
        for (const kind of missing) {
          const file = join(work, `${id}-${kind === 'youtube' ? 'video' : 'short'}.mp4`);
          if (kindOfFile(file) !== kind) throw new Stop(`${file} doesn't have the shape of a ${names[kind]}.`);
          const at = step.when === 'at' ? publishTime(step[kind]) : undefined;
          const when = at ? `public on ${philippineTime(at)}, Philippine time` : 'unlisted';
          if (dryRun) { console.log(`${id}: would upload the ${names[kind]}, ${when}.`); continue; }
          const video = await uploadVideo(new Uint8Array(readFileSync(file)), at ? publishLater(details[kind], at) : details[kind], access);
          there.set(details[kind].snippet.title, { id: video.id, privacy: video.privacy });
          console.log(`${id}: uploaded the ${names[kind]}, ${when}: https://youtu.be/${video.id}`);
          if (kind === 'youtube') await setThumbnail(video.id, new Uint8Array(readFileSync(join(work, `${id}-thumbnail.png`))), access);
          // Only right after its Short went up, so it can't be posted twice.
          else {
            const posted = spawnSync('node', ['scripts/facebook.mjs', 'post', id, file, '--at', step.short], { encoding: 'utf8' });
            console.log(posted.stdout);
            if (posted.status !== 0) throw new Stop(`the Short is on YouTube, but not on Facebook: ${posted.stderr}`);
          }
        }
        if (!dryRun) uploaded.push({ id, made, videos: ['youtube', ...(dates.has(id) ? ['short'] : [])].map((kind) => there.get(details[kind].snippet.title).id), reel: missing.includes('short') });
      } catch (error) {
        if (error instanceof LimitReached) {
          full = true;
          console.log(`${error.message} The rest goes up in the next daily run.`);
        } else if (error instanceof Stop) problems.push(`${id}: ${error.message}`);
        else throw error;
      } finally {
        rmSync(work, { recursive: true, force: true });
        // A private video doesn't play on the lesson's page.
        const video = there.get(details.youtube.snippet.title);
        if (video && ['public', 'unlisted'].includes(video.privacy)) writeFileSync(lesson.path, addVideo(lesson.text, video.id));
      }
    }
    // The files go only once YouTube and Facebook have finished with them. If that takes too long, GitHub deletes them after 90 days.
    const finished = async ({ id, videos, reel }) => {
      for (const video of videos) if ((await findVideo(video, access)).status.uploadStatus !== 'processed') return false;
      return !reel || spawnSync('node', ['scripts/facebook.mjs', 'ready', id]).status === 0;
    };
    const until = Date.now() + 10 * 60_000;
    for (const upload of uploaded) {
      let done;
      while (!(done = await finished(upload)) && Date.now() < until) await new Promise((next) => setTimeout(next, 20_000));
      if (done) gh('-X', 'DELETE', `repos/${process.env.GITHUB_REPOSITORY}/actions/artifacts/${upload.made.id}`);
      console.log(done ? `${upload.id}: every upload is complete, so its finished files are deleted.` : `${upload.id}: an upload isn't complete yet, so its finished files stay.`);
    }
    if (problems.length) throw new Stop(`\nThese need a look:\n- ${problems.join('\n- ')}`);
  },

  thumbnail(id, file) {
    if (!id || !file) throw new Stop('Name the lesson and the HTML file with the picture. scripts/thumbnail has examples.');
    readLesson(id);
    if (!existsSync(file)) throw new Stop(`There is no file at ${file}.`);
    const chrome = browser();
    if (!chrome) throw new Stop('This needs Google Chrome. If it is somewhere unusual, put its path in CHROME.');
    const picture = resolve(`${id}-thumbnail.png`);
    const work = mkdtempSync(join(tmpdir(), 'thumbnail-'));
    try {
      const page = join(work, 'page.html');
      writeFileSync(page, thumbnailPage(id, readFileSync(file, 'utf8'), pathToFileURL(resolve('.')).href, readFileSync('public/mulat-face.svg', 'utf8')));
      // A profile of its own, so it works while Chrome is open. The time budget lets the fonts load and the title fit.
      const taken = spawnSync(chrome, ['--headless', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', `--user-data-dir=${join(work, 'profile')}`, '--window-size=1280,720', '--force-device-scale-factor=1', '--virtual-time-budget=3000', `--screenshot=${picture}`, pathToFileURL(page).href], { encoding: 'utf8', timeout: 60_000 });
      if (taken.status !== 0 || !existsSync(picture)) throw new Stop(`Chrome couldn't take the picture: ${taken.stderr || taken.error}`);
    } finally {
      rmSync(work, { recursive: true, force: true });
    }
    console.log(`Saved ${picture}`);
  },

  async ['use-thumbnail'](id, file) {
    if (!id || !file) throw new Stop('Name the lesson and the PNG file.');
    const video = videoOf(readLesson(id).text);
    if (!video) throw new Stop('This lesson has no video yet. Upload it first.');
    if (!existsSync(file)) throw new Stop(`There is no file at ${file}.`);
    const access = await signedIn();
    await checkChannel(access);
    await setThumbnail(video, new Uint8Array(readFileSync(file)), access);
    console.log(`Done: https://youtu.be/${video} has the new thumbnail. YouTube may show the old one for a while.`);
  },

  async upload(id, ...files) {
    const flag = files.indexOf('--at');
    const at = flag < 0 ? undefined : publishTime(files.splice(flag, 2)[1] ?? '');
    if (at && files.length !== 1) throw new Stop('With --at, name one file, because the video and its Short go out on different days.');
    if (!id || files.length < 1 || files.length > 2) throw new Stop('Name the lesson, and the video, its Short or both.');
    const lesson = readLesson(id);
    const videos = files.map((file) => ({ file, kind: kindOfFile(file) }));
    // Everything is checked before the first upload, because nothing here can delete a video.
    if (videos.length === 2 && videos[0].kind === videos[1].kind) throw new Stop(`Both files are a ${names[videos[0].kind]}. A Short is upright, and the other video is wide.`);
    for (const { kind } of videos) if (hasVideo(lesson.text, kind)) throw new Stop(`${lesson.path} already names a ${names[kind]}. Remove its "${kind}" line first if you want to replace it.`);
    for (const { kind } of videos) show(lesson.details(kind));
    const access = await signedIn();
    console.log(`Uploading to ${await checkChannel(access)}...`);
    for (const { file, kind } of videos) {
      const video = await uploadVideo(new Uint8Array(readFileSync(file)), at ? publishLater(lesson.details(kind), at) : lesson.details(kind), access);
      // Said first, so the address isn't lost if the lesson can't be changed.
      console.log(`Uploaded the ${names[kind]}: https://youtu.be/${video.id}`);
      lesson.text = addVideo(lesson.text, video.id, kind);
      writeFileSync(lesson.path, lesson.text);
      console.log(`Added to ${lesson.path}. YouTube needs a few minutes before it plays.`);
      const wanted = at ? 'private' : 'unlisted';
      const inTime = !at || new Date(video.publishAt ?? NaN).getTime() === at.getTime();
      if (at && inTime) console.log(`YouTube makes it public at ${at.toISOString()}.${kind === 'youtube' ? " Until then it won't play on the lesson's page, so merge its line after that." : ''}`);
      if (!inTime) console.log(`Check it in YouTube Studio: it should be scheduled for ${at.toISOString()}, but YouTube says "${video.publishAt}".`);
      if (video.privacy !== wanted || video.madeForKids !== true)
        console.log(`Check it in YouTube Studio: it should be ${wanted} and made for kids, but YouTube says "${video.privacy}" and made for kids "${video.madeForKids}".`);
    }
  },

  async reschedule(video, time) {
    if (!video || !time) throw new Stop('Name the video, by address or id, and its new time.');
    const id = videoId(video);
    const at = publishTime(time);
    const access = await signedIn();
    await checkChannel(access);
    await reschedule(id, at, access);
    console.log(`Moved: YouTube makes https://youtu.be/${id} public on ${philippineTime(at)}, Philippine time.`);
  },

  async status(...given) {
    if (given.length === 0) throw new Stop('Name the videos, by address or id.');
    const access = await signedIn();
    await checkChannel(access);
    for (const id of given.map(videoId)) {
      const { title, status } = await findVideo(id, access);
      const when = status.publishAt ? `, public on ${philippineTime(new Date(status.publishAt))}, Philippine time` : '';
      console.log(`https://youtu.be/${id}  ${status.privacyStatus}${when}  ${title}`);
    }
  },

  async publish(id) {
    if (!id) throw new Stop('Name the lesson.');
    const { path, text } = readLesson(id);
    const videos = Object.keys(names).flatMap((kind) => videoOf(text, kind) ?? []);
    if (videos.length === 0) throw new Stop(`${path} names no video or Short.`);
    const access = await signedIn();
    await checkChannel(access);
    for (const video of videos) {
      await setPrivacy(video, 'public', access);
      console.log(`Public now: https://youtu.be/${video}`);
    }
  },

  async playlist(...ids) {
    if (ids.length === 0) throw new Stop('Name the lessons.');
    const lessons = ids.map(readLesson);
    for (const { path, text } of lessons) if (!videoOf(text)) throw new Stop(`${path} names no video.`);
    const videos = new Map(plannedLessons.filter((plan) => existsSync(lessonFile(plan))).flatMap((plan) => {
      const video = videoOf(read(lessonFile(plan)));
      return video ? [[plan.id, video]] : [];
    }));
    const access = await signedIn();
    await checkChannel(access);
    for (const id of ids) {
      const { title, id: list, added } = await addToPlaylist(id, videos, siteName, access);
      console.log(`${added ? 'Added to' : 'Already in'} "${title}": https://youtu.be/${videos.get(id)}\nhttps://www.youtube.com/playlist?list=${list}`);
    }
  },

  async unlist(...given) {
    if (given.length === 0) throw new Stop('Name the videos, by address or id.');
    const videos = given.map(videoId);
    // A lesson's own video should stay public.
    const used = plannedLessons.map(lessonFile).filter((path) => existsSync(path)).map((path) => [path, readFileSync(path, 'utf8')]);
    for (const video of videos) {
      const [path] = used.find(([, text]) => Object.keys(names).some((kind) => videoOf(text, kind) === video)) ?? [];
      if (path) throw new Stop(`${path} still uses ${video}. Put the new video there first.`);
    }
    const access = await signedIn();
    await checkChannel(access);
    for (const video of videos) {
      await setPrivacy(video, 'unlisted', access);
      console.log(`Unlisted now: https://youtu.be/${video}`);
    }
  },

  show(id) {
    const { details } = readLesson(id);
    for (const kind of Object.keys(names)) show(details(kind));
  },
};

const [command, ...rest] = process.argv.slice(2);
try {
  if (!Object.hasOwn(commands, command ?? '')) {
    console.log(help);
    process.exitCode = command ? 1 : 0;
  } else await commands[command](...rest);
} catch (error) {
  if (!(error instanceof Stop)) throw error;
  console.error(error.message);
  process.exitCode = 1;
}
