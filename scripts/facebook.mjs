// Posts a lesson's Short on our Facebook Page as a Reel. docs/MAINTAINING.md has the setup, under "Post Shorts on Facebook".
// The sign-in is kept outside this repository, in a file that only you can read.
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { createInterface } from 'node:readline';
import { getPlannedLesson } from '../src/curriculum/catalogue.ts';
import { parseParts } from '../src/lessons/format.ts';
import { checkPage, checkReel, checkReelTime, describeReel, missingPermissions, pageAddress, permissions, postReel, reelReady, reelStatus, rewordReel, signInToPage } from '../src/lessons/facebook.ts';
import { addLink, justPosted, linkComment, movePost, readPost, schedulePost } from '../src/lessons/lesson-post.ts';
import { lessonFile, philippineTime, publishTime, Stop } from '../src/lessons/video-upload.ts';

const help = `npm run facebook -- <command>

  copy-for-github            Copy the saved sign-in for GitHub's secret FACEBOOK_SIGN_IN. For a Mac
  check                      Say which Page the sign-in is for, if it still works and has every permission. Posts nothing
  link-comments              Comment the lesson's address under each lesson post of the last day, once
  login                      Sign in to the Page, once. It asks for three things: see docs/MAINTAINING.md
  post <lesson> <short>      Post a lesson's Short on ${pageAddress} as a Reel, now
  post <lesson> <short> --at <time>  Have Facebook post it at that Philippine time, such as 2026-12-29T17:00
  reword <lesson>...         Give Reels that Facebook already has the words that show prints
  status [<lesson>...]       Say what Facebook has now for the Reels posted from this computer
  ready <lesson>             Succeed only if Facebook has finished working on its Reel
  schedule <lesson>...       Have Facebook post the pictures and captions in scripts/posts at their times
  move <lesson>...           Move posts that Facebook holds to the times in scripts/posts
  show <lesson>              Show the words that the Reel would get. Posts nothing`;

const folder = join(homedir(), '.config', 'openacademy');
const saved = join(folder, 'facebook.json');
// Which lesson has which Reel, so that running a command twice can't post one twice.
const reelsFile = join(folder, 'facebook-reels.json');
const readReels = () => (existsSync(reelsFile) ? JSON.parse(readFileSync(reelsFile, 'utf8')) : {});

function save(file, data) {
  mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
  writeFileSync(file, JSON.stringify(data, null, 2), { mode: 0o600 });
  chmodSync(file, 0o600);
}

function signedIn() {
  // GitHub gives the sign-in as a secret.
  if (process.env.FACEBOOK_SIGN_IN) return JSON.parse(process.env.FACEBOOK_SIGN_IN);
  if (!existsSync(saved)) throw new Stop('Sign in first: npm run facebook -- login');
  return JSON.parse(readFileSync(saved, 'utf8'));
}

function wordsFor(id) {
  let plan;
  try {
    plan = getPlannedLesson(id);
  } catch {
    throw new Stop(`There is no lesson "${id}". Use the last part of its address, such as which-has-more.`);
  }
  const path = lessonFile(plan);
  if (!existsSync(path)) throw new Stop(`The lesson "${id}" isn't written yet.`);
  const text = readFileSync(path, 'utf8');
  return describeReel(id, parseParts(text.slice(text.indexOf('\n---', 3) + 4)).objective);
}

function checkFile(file) {
  if (!existsSync(file)) throw new Stop(`There is no file at ${file}.`);
  const asked = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', file], { encoding: 'utf8' });
  if (asked.error?.code === 'ENOENT') throw new Stop('This needs ffmpeg. On a Mac: brew install ffmpeg');
  const { streams: [picture] = [], format } = JSON.parse(asked.stdout || '{}');
  if (!picture) throw new Stop(`${file} isn't a video.`);
  checkReel(picture.width, picture.height, Number(format.duration));
}

/** Asks for a line. A secret one isn't shown, and never lands in the terminal's history. */
function askFor(question, secret) {
  return new Promise((resolve) => {
    const line = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    line.question(`${question}: `, (answer) => {
      line.close();
      if (secret) process.stdout.write('\n');
      resolve(answer.trim());
    });
    if (secret) line._writeToOutput = () => {};
  });
}

const postsFolder = new URL('posts/', import.meta.url);
const lessonPost = (id) => {
  const file = new URL(`${id}.md`, postsFolder);
  if (!existsSync(file)) throw new Stop(`There is no post at scripts/posts/${id}.md.`);
  return readPost(id, readFileSync(file, 'utf8'));
};

/** Does one thing with each post, and says at the end which ones went wrong. */
async function eachPost(ids, act) {
  if (!ids.length) throw new Stop('Name the lessons.');
  const page = signedIn();
  const problems = [];
  for (const id of ids) {
    try {
      console.log(`${id}: ${await act(lessonPost(id), page)}`);
    } catch (error) {
      if (!(error instanceof Stop)) throw error;
      problems.push(`${id}: ${error.message}`);
    }
  }
  if (problems.length) throw new Stop(problems.join('\n'));
}

const commands = {
  async schedule(...ids) {
    await eachPost(ids, async (post, page) => {
      const sent = await schedulePost(post, new Uint8Array(readFileSync(new URL(`${post.id}.png`, postsFolder))), page);
      return sent ? `Facebook posts it on ${philippineTime(post.at)}, Philippine time.` : 'Facebook already has it, so nothing was sent.';
    });
  },

  async move(...ids) {
    await eachPost(ids, async (post, page) => ({
      moved: `moved to ${philippineTime(post.at)}, Philippine time.`,
      there: 'Facebook has it at the right time already.',
      'no post': 'Facebook holds no such post, so nothing was moved.',
    }[await movePost(post, page)]));
  },

  async ['link-comments']() {
    const due = justPosted(readdirSync(postsFolder).filter((name) => name.endsWith('.md') && name !== 'README.md').map((name) => lessonPost(name.slice(0, -3))));
    if (!due.length) return console.log('No lesson post went public in the last day.');
    const page = signedIn();
    for (const post of due) {
      const result = await addLink(post, page);
      console.log(`${post.id}: ${{ added: `commented "${linkComment(post.id)}"`, there: 'its link is there already.', 'no post': 'the Page has no such post, so there is nothing to comment on.' }[result]}`);
    }
  },

  async login() {
    if (!process.stdin.isTTY) throw new Stop('Run this in a terminal yourself, because it asks for a secret.');
    console.log(`The token needs ${permissions.join(', ')}. What you paste for the last two isn't shown.`);
    const id = await askFor('App ID');
    const secret = await askFor('App secret', true);
    const token = await askFor('Token from the Graph API Explorer', true);
    if (!id || !secret || !token) throw new Stop('All three are needed.');
    const page = await signInToPage({ id, secret }, token);
    save(saved, page);
    console.log(`Signed in to the Page "${page.name}". This is kept in ${saved}, which only you can read.`);
  },

  ['copy-for-github']() {
    const copied = spawnSync('pbcopy', { input: JSON.stringify(signedIn()) });
    if (copied.status !== 0) throw new Stop('The sign-in could not be copied, because this needs a Mac.');
    console.log('The sign-in is on your clipboard. Paste it as the secret FACEBOOK_SIGN_IN on GitHub, then copy something else.');
  },

  async check() {
    const page = signedIn();
    console.log(`Page: ${await checkPage(page)}`);
    const missing = await missingPermissions(page);
    if (missing.length) throw new Stop(`The sign-in lacks ${missing.join(' and ')}. Make a new token with every permission: npm run facebook -- login`);
    console.log('It has every permission.');
  },

  async post(id, ...files) {
    const flag = files.indexOf('--at');
    const at = flag < 0 ? undefined : publishTime(files.splice(flag, 2)[1] ?? '');
    if (!id || files.length !== 1) throw new Stop('Name the lesson and its Short.');
    if (at) checkReelTime(at);
    const words = wordsFor(id);
    checkFile(files[0]);
    const reels = readReels();
    if (reels[id]) throw new Stop(`"${id}" already has a Reel, ${reels[id].id}. To post another, first delete that one on Facebook and take its line out of ${reelsFile}.`);
    const page = signedIn();
    console.log(`${words}\n\nSending it to "${page.name}"...`);
    const reel = await postReel(new Uint8Array(readFileSync(files[0])), words, page, at);
    save(reelsFile, { ...reels, [id]: { id: reel, at: (at ?? new Date()).toISOString() } });
    console.log(at ? `Facebook posts it on ${philippineTime(at)}, Philippine time.` : 'Posted. Facebook needs a few minutes before it plays.');
    console.log(`Check it with: npm run facebook -- status ${id}`);
  },

  async reword(...ids) {
    const reels = readReels();
    if (!ids.length) throw new Stop('Name the lessons.');
    const missing = ids.filter((id) => !reels[id]);
    if (missing.length) throw new Stop(`No Reel was posted from this computer for: ${missing.join(', ')}`);
    const page = signedIn();
    for (const id of ids) {
      const words = wordsFor(id);
      await rewordReel(reels[id].id, words, page);
      console.log(`${id} now says:\n${words}\n`);
    }
  },

  async status(...ids) {
    const reels = readReels();
    const wanted = ids.length ? ids : Object.keys(reels);
    if (!wanted.length) throw new Stop('No Reel was posted from this computer yet.');
    const page = signedIn();
    for (const id of wanted) console.log(`${id}  ${reels[id] ? await reelStatus(reels[id].id, page) : 'has no Reel from this computer'}`);
  },

  async ready(id) {
    const reel = readReels()[id];
    if (!reel || !(await reelReady(reel.id, signedIn()))) throw new Stop('Not finished yet.');
  },

  show(id) {
    console.log(wordsFor(id ?? ''));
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
