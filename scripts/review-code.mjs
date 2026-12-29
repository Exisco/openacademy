// Has AI review the code that a pull request changes, fix what it finds, and merge what needs no person.
// GitHub runs it. See "The code review" in README.md.
//
//   node scripts/review-code.mjs scope <base>            "code", or "lessons" if the change needs no browser test
//   node scripts/review-code.mjs seen                    what the last review of this pull request read, for `run`
//   node scripts/review-code.mjs run                     review and fix the current branch against origin/main
//   node scripts/review-code.mjs publish                 push the fixes, post the review and start what comes next
//   node scripts/review-code.mjs merge <number> <sha>    merge that commit if the rules allow it
//
// All but `scope` hold a key, so on GitHub they are main's copy of this file, with main's packages. `run` holds the one to Claude. It reads and
// edits the pull request in the current folder, but its code and packages run only in a container without the key. `seen` may only read
// GitHub. `publish` and `merge` hold a sign-in to GitHub, and take what `run` leaves in .code-review/ as data only: the event, the report and the fixes.
import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { askClaude } from './claude.mjs';
import { image, locked } from './container.mjs';
import { all, fileAt, git, github, repository } from './github.mjs';
import { onlyText } from './quiet.mjs';
import { attentionPrompt, attentionSchema, codeIn, commitNote, fitting, fixedTitle, fixesSchema, fixPrompt, isLessonWork, joinSame, lastSeen, linesIn, matchFixes, mayMerge, mergesByItself, minor, needsBrowser, notStarted, onlyListed, outOfReach, personReasons, readFindings, readNumstat, repairPrompt, repairSchema, report, reportTitle, samePrompt, sameSchema, searchNotes, sinceNote, stillPrompt, stillSchema, unsettled, verdict, whichStill } from '../src/review/code-review.ts';

const folder = '.code-review';
const fixes = `${folder}/fixes.bundle`;
/** Reviews of one push. Each but the last may be followed by fixes, and only the fixes are reviewed again. */
const rounds = 3;
/** Tries to get the checks green again after a round of fixes. The checks stop at the first that fails, so a second one may show only then. */
const repairs = 3;
/** With less time left than this, in milliseconds, no repair starts, because the checks and a review have to run again after it. */
const repairTime = 45 * 60_000;
/** What a push adds to a pull request is searched only once, unless it has more lines than this. */
const bigPush = 200;
const bot = ['-c', 'user.name=github-actions[bot]', '-c', 'user.email=41898282+github-actions[bot]@users.noreply.github.com'];
const big = { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 };
const diff = (...args) => execFileSync('git', ['diff', '--no-renames', ...args], big);
const changedSince = (base) => readNumstat(diff('--numstat', '-z', base));
/** Only pull requests into main are reviewed. GitHub names the branch here. */
const intoMain = (process.env.GITHUB_BASE_REF || 'main') === 'main';

/** No question or check starts or goes on after this, so that the result is still posted before the workflow's own time limit. */
const stopAt = Date.now() + 110 * 60_000;
/** In milliseconds. Throws when it is used up, which leaves the review unfinished. */
function timeLeft() {
  const left = stopAt - Date.now();
  if (left < 60_000) throw new Error('The code review ran out of time');
  return left;
}
/** Asks once, and once more if there is no usable answer. `use` throws for an incomplete answer, and `again` runs before the second try. */
async function ask({ minutes = 10, ...task }, use = (answer) => answer, again = () => {}) {
  for (let attempt = 1; ; attempt++) {
    const left = Math.floor(timeLeft() / 60_000);
    try {
      return use(await askClaude({ ...task, minutes: Math.min(minutes, left) }));
    } catch (error) {
      if (attempt === 2) throw error;
      console.log(`Asking again: ${error.message}`);
      again();
    }
  }
}

/**
 * The built-in /code-review of Claude Code, with our own rules from REVIEW.md on main. `nits` asks for small problems too. Every entry in
 * `notes` is one search. They run side by side and know nothing of each other, and each is told what its note says.
 */
async function review(range, paths, nits, notes = ['']) {
  const target = paths ? `${range} -- ${paths.join(' ')}` : range;
  const rules = fileAt('origin/main', 'REVIEW.md');
  const search = (note, i) => ask({
    name: `Search ${i + 1}`,
    prompt: `/code-review high${nits ? ' --include-nits' : ''} --max-findings all ${target}`,
    append: [rules && `These are this repository's own rules for a code review. Follow them, and pass them on to every agent that you start for the review.\n\n${rules}`, note].filter(Boolean).join('\n\n'),
    tools: 'Read,Grep,Glob,Bash,Agent,Skill',
    // Bash isn't listed: Claude Code allows the read-only forms of Git by itself. A rule such as Bash(git diff:*) would also allow --output, which writes a file.
    allow: ['Read', 'Grep', 'Glob', 'Agent', 'Skill'],
    cwd: process.cwd(),
    minutes: 40,
  }, (reply) => {
    console.log(reply);
    return readFindings(reply).map((f) => ({ ...f, file: f.file.replace(`${process.cwd()}/`, '') })).filter((f) => !isLessonWork(f.file));
  });
  // All of them must finish. A search that broke off may have missed what only it was told to look for. The error carries what the others found.
  const lists = await Promise.allSettled(notes.map(search));
  const failed = lists.find((l) => l.status === 'rejected');
  const all = lists.flatMap((l) => l.value ?? []);
  console.log(`Searches: ${lists.map((l) => l.value?.length ?? 'unfinished').join(' + ')} found`);
  const found = notes.length === 1 || all.length < 2 ? all : await grouped(all);
  if (failed) throw Object.assign(failed.reason, { found });
  return found;
}
/** Makes one problem of those that were found twice. If that gets no answer, they all stay as they are. */
async function grouped(found) {
  try {
    return joinSame(found, (await ask({ name: 'Same problems', prompt: samePrompt(found), schema: sameSchema })).groups);
  } catch (error) {
    console.log(`Not grouped: ${error.message}`);
    return found;
  }
}
/** Known problems and new ones. A search may have found a known one again. */
const together = async (known, found) => (known.length && found.length ? grouped([...known, ...found]) : [...known, ...found]);
/** Those of the problems, left open or fixed before, that the pull request still has. */
async function stillOpen(problems) {
  if (!problems.length) return [];
  return ask({ name: 'What is still there', prompt: stillPrompt(problems), schema: stillSchema, tools: 'Read,Grep,Glob', allow: ['Read', 'Grep', 'Glob'], cwd: process.cwd(), minutes: 30 }, ({ results }) => whichStill(problems, results));
}
/**
 * Where this review starts. That is the last commit that a review read to the end, with what main got since merged into it, so that a merge
 * of main isn't read as the pull request's own work. It is the base if there was none, or if the branch was rewritten.
 */
function startOf(base, commit) {
  if (!commit || spawnSync('git', ['merge-base', '--is-ancestor', commit, 'HEAD']).status !== 0) return base;
  // Where the two clash, the tree holds both versions, and the difference shows how the branch settled it.
  const { status, stdout } = spawnSync('git', ['merge-tree', '--write-tree', '--no-messages', commit, base], big);
  const tree = stdout?.split('\n')[0];
  return (status === 0 || status === 1) && tree ? git(...bot, 'commit-tree', tree, '-p', commit, '-p', base, '-m', 'What was reviewed') : base;
}
/** Whether a person must merge the change as it is now, and whether it needs a browser test. */
async function attend(base) {
  const paths = changedSince(base).map((c) => c.path);
  const text = diff(base, '--', ...codeIn(paths), ':!package-lock.json');
  return ask({ name: 'What needs a person', prompt: attentionPrompt(process.env.TITLE ?? '', process.env.BODY ?? '', paths, text.slice(0, 400_000)), schema: attentionSchema });
}
const edit = (name, prompt, schema, use, again) => ask({ name, prompt, schema, tools: 'Read,Grep,Glob,Edit,Write', allow: ['Read', 'Grep', 'Glob', 'Edit', 'Write'], cwd: process.cwd(), minutes: 30 }, use, again);
/** Throws away everything since the last commit. */
function undo() {
  git('reset', '--hard');
  git('clean', '-fd');
}
/** Says whether it had to throw away changes to `.github/`. */
function stage() {
  git('add', '--all');
  if (!git('diff', '--cached', '--name-only', '--', '.github')) return false;
  git('restore', '--staged', '--worktree', '--source=HEAD', '--', '.github');
  return true;
}

/**
 * Runs the same checks as GitHub on the fixes, apart from the access rules, which need Java. Gives back what failed, or nothing.
 * The pull request's code and packages run here, so they get a container of their own, a copy of the files and none of our
 * environment. The key to Claude is in this process, where they can't see it. Only the result and the printed text come back.
 */
function failedChecks(base) {
  const copy = mkdtempSync(join(tmpdir(), 'checks-'));
  const box = basename(copy);
  try {
    cpSync('.', copy, { recursive: true, verbatimSymlinks: true });
    execFileSync('docker', ['run', '--detach', '--init', '--name', box, ...locked, '--shm-size', '1g',
      '--env', 'CI=true', '--env', 'HOME=/tmp', '--env', 'ASTRO_TELEMETRY_DISABLED=1', '--volume', `${copy}:/work`, '--workdir', '/work', image, 'sleep', 'infinity'], { stdio: 'inherit', timeout: Math.min(15 * 60_000, timeLeft()) });
    for (const command of ['npm ci', 'npm run check', 'npm test', `npm run test:undo -- ${base}`, 'npm run test:site', 'npx playwright install chromium webkit', 'npm run test:browser']) {
      const { status, stdout, stderr } = spawnSync('docker', ['exec', box, 'sh', '-c', command], { ...big, timeout: Math.min(15 * 60_000, timeLeft()) });
      if (status !== 0) {
        // A check that was cut short says nothing about the fixes.
        timeLeft();
        return { command, output: `${command}\n${`${stdout}\n${stderr}`.slice(-20_000)}` };
      }
    }
  } finally {
    spawnSync('docker', ['rm', '--force', box]);
    rmSync(copy, { recursive: true, force: true });
  }
}

const withoutTest = (todo) => ({ file: 'tests/browser', line: 1, severity: 'Important', summary: 'This adds a new feature, and no test uses it in a real browser.', failure_scenario: todo });
/** `attend` looks for this one afresh each time. */
const isUntested = (f) => f.summary === withoutTest('').summary;

async function run() {
  onlyText();
  const base = git('merge-base', 'origin/main', 'HEAD');
  const original = git('rev-parse', 'HEAD');
  const changed = changedSince(base);
  const code = codeIn(changed.map((c) => c.path));
  mkdirSync(folder, { recursive: true });
  if (!code.length || !intoMain) return writeFileSync(`${folder}/event`, 'SKIP');

  // Every new look at the same code finds something else. So all of it is searched several times at first, and later only what is new.
  const seen = JSON.parse(process.env.SEEN || '{}');
  /** The step before this one always gives an answer, so GitHub didn't tell it what the last review left open. */
  const forgotten = process.env.SEEN === '';
  const start = startOf(base, seen.commit);
  const again = start !== base;
  const fresh = again ? changedSince(start) : changed;
  const outcome = { fixed: [], disputed: [], open: [], person: [], ...(again && { since: seen.commit }) };
  const person = [];
  /** The problems to fix. Small ones that weren't asked for may come up anyway, and are only listed in the report. */
  const settle = (all, small) => {
    if (small) return all;
    outcome.disputed.push(...onlyListed(all));
    return all.filter((f) => !minor(f));
  };
  const look = async (range, paths, small, notes) => settle(await review(range, paths, small, notes), small);
  /** Problems that aren't settled yet. Whatever is in here at the end is left open. */
  let found = [];
  /** The last commit that was read to the end. */
  let readTo;
  try {
    if (forgotten) throw new Error('GitHub did not say what the last review left open');
    const attending = attend(base);
    // Its failure is dealt with below, once the review is done.
    attending.catch(() => {});
    const read = codeIn(fresh.map((c) => c.path));
    const notes = !again ? searchNotes : linesIn(fresh) > bigPush ? searchNotes.map((note) => `${sinceNote}\n\n${note}`) : [sinceNote];
    console.log(again ? `Reads what is new since ${seen.commit}: ${read.length} files, ${linesIn(fresh)} lines` : 'Reads the whole pull request');
    let failure;
    // Also after the branch was rewritten, when all of it is read again. Without an answer, all of them stay open. Older marks may still hold the missing browser test.
    const known = (seen.open ?? []).filter((f) => !isUntested(f));
    const old = stillOpen(known).catch((error) => {
      failure = error;
      return known;
    });
    if (read.length) {
      try {
        found = await look(`${start}..HEAD`, read.length < fresh.length ? read : undefined, true, notes);
      } catch (error) {
        failure = error;
        found = error.found ?? [];
      }
    }
    found = await together(await old, found);
    // Only now, so that the report lists what the other searches found and what is still open.
    if (failure) throw failure;
    const attention = await attending;
    person.push(...attention.person);
    if (attention.untested) found.push(withoutTest(attention.untested));
    readTo = original;

    for (let round = 1; found.length; round++) {
      console.log(`Round ${round}: ${found.length} to fix\n${found.map((f) => `- ${f.severity} ${f.file}:${f.line} ${f.summary}`).join('\n')}`);
      outcome.open.push(...found.filter((f) => outOfReach(f.file)));
      found = found.filter((f) => !outOfReach(f.file));
      if (round === rounds || !found.length) break;
      const before = git('rev-parse', 'HEAD');
      const judged = await edit('Fixes', fixPrompt(found), fixesSchema, ({ results }) => matchFixes(found, results), undo);
      let dropped = stage();
      let repaired = false;
      if (git('diff', '--cached', '--name-only')) {
        let failed = failedChecks(base);
        for (let repair = 1; failed && repair <= repairs && stopAt - Date.now() > repairTime; repair++) {
          console.log(failed.output);
          try {
            await edit('Repair', repairPrompt(failed.output), repairSchema);
            repaired = true;
            dropped = stage() || dropped;
            failed = failedChecks(base);
          } catch (error) {
            // The check that failed before is still the reason why the fixes can't be kept, so the report names it.
            console.error(error);
            break;
          }
        }
        if (failed) {
          console.log(failed.output);
          git('reset', '--hard', before);
          outcome.broken = `\`${failed.command}\``;
          break;
        }
        // Nothing is left to commit if the repair took every fix out.
        if (git('diff', '--cached', '--name-only')) git(...bot, 'commit', '--quiet', '-m', `${fixedTitle}\n\n${judged.filter((f) => f.fixed).map((f) => `- ${commitNote(f.note)}`).join('\n')}`);
      }
      const committed = git('rev-parse', 'HEAD') !== before;
      // The fixer's word isn't enough: without a commit, or with a part thrown away, a person has to look.
      (committed && !dropped ? outcome.fixed : outcome.open).push(...judged.filter((f) => f.fixed));
      outcome.open.push(...judged.filter((f) => f.needsPerson));
      outcome.disputed.push(...judged.filter((f) => !f.fixed && !f.needsPerson));
      found = [];
      if (!committed) break;
      // Small problems count only until the first fixes are done. After that they are only listed.
      const small = repaired && round === 1;
      // A problem from an earlier review may be in code that this run didn't read, so after a repair each one is looked at by itself too.
      const checking = stillOpen(repaired ? outcome.fixed.filter((f) => !isUntested(f)) : []);
      // Its failure is dealt with below, once the review is done.
      checking.catch(() => {});
      // The repair may have taken a fix out again, so all that this run read is reviewed once more.
      found = await look(`${repaired ? start : before}..HEAD`, repaired ? codeIn(changedSince(start).map((c) => c.path)) : undefined, small);
      if (repaired) {
        const back = await checking;
        outcome.fixed = outcome.fixed.filter((f) => !back.includes(f));
        found = await together(settle(back.map(({ fixed, needsPerson, note, ...f }) => f), small), found);
      }
      readTo = git('rev-parse', 'HEAD');
    }
    // Asked again, because the fixes are part of the change now.
    if (git('rev-parse', 'HEAD') !== original) {
      const attention = await attend(base);
      person.push(...attention.person);
      if (attention.untested) {
        const problem = withoutTest(attention.untested);
        // This answer replaces what became of the same problem before the fixes.
        for (const list of ['fixed', 'disputed', 'open']) outcome[list] = outcome[list].filter((f) => f.summary !== problem.summary);
        outcome.open.push(problem);
      }
    }
  } catch (error) {
    // Fixes that passed the checks are committed by now, so they are still published.
    console.error(error);
    undo();
    outcome.unfinished = true;
  }
  outcome.open.push(...found);
  // The next review starts from here, unless this one broke off before it read everything, or left fixes that nobody read.
  outcome.unread = git('rev-parse', 'HEAD') !== readTo;
  // Without the missing browser test, because a long mark cuts off words, and `isUntested` wouldn't know it any more.
  if (!forgotten) outcome.seen = unsettled(outcome).filter((f) => !isUntested(f));
  const now = changedSince(base);
  outcome.person = [...new Set([...personReasons(now, process.env.AUTHOR ?? ''), ...person])];
  if (git('rev-parse', 'HEAD') !== original) {
    outcome.notStarted = notStarted(now.map((c) => c.path));
    git('bundle', 'create', '--quiet', fixes, `${original}..HEAD`);
  }
  writeFileSync(`${folder}/event`, verdict(outcome));
  writeFileSync(`${folder}/report.md`, report(outcome));
  console.log(report(outcome));
}

const start = (workflow, ref, inputs) => github('POST', `actions/workflows/${workflow}/dispatches`, { ref, ...(inputs && { inputs }) });

/** Tries for a while, because GitHub may have a problem, or need a moment before it knows a commit that was just pushed. */
async function patiently(send) {
  for (let attempt = 1; ; attempt++) {
    try {
      return send();
    } catch (error) {
      if (attempt === 4) throw error;
      await wait(15_000);
    }
  }
}

/** False if the owner disabled the workflow "Merge", because GitHub then refuses to start it. */
function mergingIsOn() {
  try {
    return github('GET', 'actions/workflows/merge.yml').state === 'active';
  } catch {
    return false;
  }
}

/** For the next step of the workflow, because `run` has no sign-in to GitHub. */
async function seen() {
  const last = await patiently(() => lastSeen(all(`pulls/${process.env.PULL}/reviews`)));
  console.log(`${last?.commit ? `A review read ${last.commit} to the end` : 'No review has read this pull request to the end yet'}. Problems left open: ${last?.open.length ?? 0}`);
  appendFileSync(process.env.GITHUB_OUTPUT, `seen=${JSON.stringify(last ?? {})}\n`);
}

async function publish() {
  const { PULL: number, BRANCH: branch, GH_TOKEN: token } = process.env;
  let event = readFileSync(`${folder}/event`, 'utf8');
  const dismissOld = (state, message) => {
    for (const old of all(`pulls/${number}/reviews`)) {
      if (old.user?.login === 'github-actions[bot]' && old.state === state && old.body.startsWith(reportTitle)) github('PUT', `pulls/${number}/reviews/${old.id}/dismissals`, { event: 'DISMISS', message });
    }
  };
  if (!intoMain) return console.log('Only pull requests into main are reviewed.');
  if (event === 'SKIP') {
    dismissOld('CHANGES_REQUESTED', 'This pull request changes no code any more.');
    return console.log('This changes no code, so there is no code review.');
  }
  const pull = github('GET', `pulls/${number}`);
  if (pull.state !== 'open' || pull.head.sha !== process.env.HEAD_SHA) return console.log('The pull request was closed, or someone pushed in the meantime. A new push gets its own review.');
  const pushed = existsSync(fixes);
  let sha = process.env.HEAD_SHA;
  let noChecks = false;
  if (pushed) {
    git('fetch', '--quiet', `https://x-access-token:${token}@github.com/${repository}.git`, sha);
    git('fetch', '--quiet', fixes, 'HEAD');
    sha = git('rev-parse', 'FETCH_HEAD');
    git('merge-base', '--is-ancestor', process.env.HEAD_SHA, sha);
    const { status } = spawnSync('git', ['push', '--quiet', `https://x-access-token:${token}@github.com/${repository}.git`, `${sha}:refs/heads/${branch}`], { stdio: 'inherit' });
    if (status !== 0) {
      if (github('GET', `pulls/${number}`).head.sha !== process.env.HEAD_SHA) return console.log('Someone pushed in the meantime. That push gets its own review.');
      throw new Error('GitHub refused the fixes');
    }
    // GitHub starts no checks for a push that a workflow makes, unless the workflow asks for them.
    try {
      await patiently(() => start('checks.yml', branch, { pull: number }));
    } catch (error) {
      // The review is still posted, because a second run would find a new commit and stop.
      console.error(error);
      noChecks = true;
      process.exitCode = 1;
    }
  }
  const merging = event === 'APPROVE' && !noChecks && mergingIsOn();
  let body = fitting(readFileSync(`${folder}/report.md`, 'utf8'));
  // Right under the title, because the end of a long report may be cut off inside a part that is folded up.
  const noted = (text, note) => text.replace('\n', `\n\n${note}\n`);
  if (!merging) body = body.replace(mergesByItself, noChecks ? 'Nothing is left to fix, but a person must start the checks and merge this.' : 'Merging by itself is turned off, so this waits for a person to merge it.');
  if (noChecks) body = noted(body, 'GitHub did not start the checks for the fixes. Start **Actions > Checks** by hand, on the branch of this pull request and with its number.');
  const post = (as, text) => patiently(() => github('POST', `pulls/${number}/reviews`, { commit_id: sha, event: as, body: text }));
  try {
    await post(event, body);
  } catch (error) {
    if (event !== 'APPROVE') throw error;
    event = 'COMMENT';
    body = body.replace(mergesByItself, 'Nothing is left to fix.');
    await post(event, noted(body, 'GitHub refused the approval, so this waits for a person to merge it. To allow it, turn on **Allow GitHub Actions to create and approve pull requests** in the repository settings, under **Actions > General**.'));
  }
  if (event !== 'REQUEST_CHANGES') dismissOld('CHANGES_REQUESTED', 'A later code review found nothing left to fix.');
  // A comment doesn't replace an earlier approval, which would go on showing on the pull request.
  if (event !== 'APPROVE') dismissOld('APPROVED', 'A later code review did not approve this pull request.');
  if (event === 'APPROVE' && merging) await patiently(() => start('merge.yml', 'main', { pull: number, sha }));
  if (event === 'REQUEST_CHANGES') process.exitCode = 1;
}

/** What a commit changes, counted by Git as in the review. GitHub's own list can't tell a picture from an empty file. */
function changedIn(sha) {
  // The workflow has only the last commit of main, and the comparison needs the commit where the branch began.
  git('fetch', '--quiet', '--depth=2147483647', `https://x-access-token:${process.env.GH_TOKEN}@github.com/${repository}.git`, '+refs/heads/main:refs/remotes/origin/main', sha);
  return changedSince(`origin/main...${sha}`);
}

async function merge(number, sha) {
  let changed;
  for (let minute = 0; minute < 40; minute++, await wait(60_000)) {
    const pull = github('GET', `pulls/${number}`);
    if (pull.state !== 'open' || pull.draft || pull.base.ref !== 'main' || pull.head.sha !== sha || pull.head.repo?.full_name !== repository) return console.log('This commit is no longer waiting to be merged.');
    changed ??= changedIn(sha);
    const runs = github('GET', `commits/${sha}/check-runs?per_page=100`).check_runs;
    const { answer, why } = mayMerge(sha, pull.user?.login ?? '', changed, all(`pulls/${number}/reviews`), runs);
    console.log(why);
    if (answer === 'no') return;
    if (answer === 'yes') {
      // GitHub refuses if anything was pushed since.
      github('PUT', `pulls/${number}/merge`, { sha, merge_method: 'merge' });
      // GitHub starts no checks for this merge by itself either.
      return start('checks.yml', 'main');
    }
  }
  throw new Error('The checks did not finish in time, so a person merges this');
}

const [command, ...args] = process.argv.slice(2);
if (command === 'scope') console.log(needsBrowser(changedSince(args[0]).map((c) => c.path)) ? 'code' : 'lessons');
else if (command === 'seen') await seen();
else if (command === 'run') await run();
else if (command === 'publish' && existsSync(`${folder}/event`)) await publish();
else if (command === 'merge' && /^\d+$/.test(args[0]) && /^[0-9a-f]{40}$/.test(args[1])) await merge(args[0], args[1]);
else throw new Error('Say what to do: scope <base>, seen, run, publish, or merge <number> <sha>');
