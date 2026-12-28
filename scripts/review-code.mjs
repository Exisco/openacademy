// Has AI review the code that a pull request changes, fix what it finds, and merge what needs no person.
// GitHub runs it. See "The code review" in README.md.
//
//   node scripts/review-code.mjs scope <base>            "code" or "lessons": what differs from the base
//   node scripts/review-code.mjs run                     review and fix the current branch against origin/main
//   node scripts/review-code.mjs publish                 push the fixes, post the review and start what comes next
//   node scripts/review-code.mjs merge <number> <sha>    merge that commit if the rules allow it
//
// `run` needs Claude Code and has no sign-in to GitHub. `publish` and `merge` have one, and ask no AI. The two meet in .code-review/.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { setTimeout as wait } from 'node:timers/promises';
import { askClaude } from './claude.mjs';
import { all, git, github, repository } from './github.mjs';
import { attentionPrompt, attentionSchema, codeIn, fixesSchema, fixPrompt, isLessonWork, matchFixes, mayMerge, personReasons, readFindings, readNumstat, repairPrompt, repairSchema, report, reportTitle, verdict } from '../src/review/code-review.ts';

const folder = '.code-review';
/** Reviews of one push. Each but the last may be followed by fixes, and only the fixes are reviewed again. */
const rounds = 3;
const big = { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 };
const diff = (...args) => execFileSync('git', ['diff', '--no-renames', ...args], big);
const changedSince = (base) => readNumstat(diff('--numstat', '-z', base));

/** The built-in /code-review of Claude Code, with our own rules from REVIEW.md on main. */
async function review(range, paths, first) {
  const target = paths ? `${range} -- ${paths.join(' ')}` : range;
  const reply = await askClaude({
    prompt: `/code-review high${first ? ' --include-nits' : ''} --max-findings all ${target}`,
    tools: 'Read,Grep,Glob,Bash,Agent,Skill',
    allow: ['Read', 'Grep', 'Glob', 'Agent', 'Skill', ...['diff', 'log', 'show', 'merge-base', 'rev-parse', 'status', 'blame', 'ls-files', 'grep'].map((c) => `Bash(git ${c}:*)`)],
    cwd: process.cwd(),
    minutes: 40,
  });
  console.log(reply);
  return readFindings(reply).map((f) => ({ ...f, file: f.file.replace(`${process.cwd()}/`, '') })).filter((f) => !isLessonWork(f.file));
}
const edit = (prompt, schema) => askClaude({ prompt, schema, tools: 'Read,Grep,Glob,Edit,Write', allow: ['Read', 'Grep', 'Glob', 'Edit', 'Write'], cwd: process.cwd(), minutes: 30 });
/** GitHub lets no workflow change a workflow, so problems there are left for a person. */
const outOfReach = (path) => path.startsWith('.github/');
function stage() {
  git('add', '--all');
  if (git('diff', '--cached', '--name-only', '--', '.github')) git('restore', '--staged', '--worktree', '--source=HEAD', '--', '.github');
}

/** Runs the same checks as GitHub on the fixes. Gives back what failed, or nothing. */
function failedChecks() {
  // The code of the pull request runs here, so it doesn't get the key to Claude.
  const { CLAUDE_CODE_OAUTH_TOKEN: _, ...env } = process.env;
  for (const command of ['npm run check', 'npm test', 'npm run test:site', 'npx playwright install --with-deps chromium', 'npm run test:browser']) {
    const { status, stdout, stderr } = spawnSync(command, { ...big, shell: true, env, timeout: 15 * 60_000 });
    if (status !== 0) return { command, output: `${command}\n${`${stdout}\n${stderr}`.slice(-20_000)}` };
  }
}

async function run() {
  const base = git('merge-base', 'origin/main', 'HEAD');
  const changed = changedSince(base);
  const code = codeIn(changed.map((c) => c.path));
  mkdirSync(folder, { recursive: true });
  if (!code.length) return writeFileSync(`${folder}/event`, 'SKIP');

  const text = diff(base, '--', ...code, ':!package-lock.json');
  const [attention, firstFound] = await Promise.all([
    askClaude({ prompt: attentionPrompt(process.env.TITLE ?? '', process.env.BODY ?? '', changed.map((c) => c.path), text.slice(0, 400_000)), schema: attentionSchema }),
    review(`${base}..HEAD`, code.length < changed.length ? code : undefined, true),
  ]);
  let found = firstFound;
  if (attention.untested) found.push({ file: 'tests/browser', line: 1, severity: 'Important', summary: 'This adds a new feature, and no test uses it in a real browser.', failure_scenario: attention.untested });

  const outcome = { fixed: [], disputed: [], open: [], person: [] };
  for (let round = 1; found.length; round++) {
    console.log(`Round ${round}: ${found.length} to fix\n${found.map((f) => `- ${f.severity} ${f.file}:${f.line} ${f.summary}`).join('\n')}`);
    outcome.open.push(...found.filter((f) => outOfReach(f.file)));
    found = found.filter((f) => !outOfReach(f.file));
    if (round === rounds || !found.length) {
      outcome.open.push(...found);
      break;
    }
    const before = git('rev-parse', 'HEAD');
    const judged = matchFixes(found, (await edit(fixPrompt(found), fixesSchema)).results);
    stage();
    if (git('diff', '--cached', '--name-only')) {
      let failed = failedChecks();
      if (failed) {
        console.log(failed.output);
        await edit(repairPrompt(failed.output), repairSchema);
        stage();
        failed = failedChecks();
      }
      if (failed) {
        console.log(failed.output);
        git('reset', '--hard', before);
        outcome.broken = `\`${failed.command}\``;
        outcome.open.push(...found);
        break;
      }
      git('-c', 'user.name=github-actions[bot]', '-c', 'user.email=41898282+github-actions[bot]@users.noreply.github.com', 'commit', '--quiet', '-m', `Fix what the code review found\n\n${judged.filter((f) => f.fixed).map((f) => `- ${f.note}`).join('\n')}`);
    }
    outcome.fixed.push(...judged.filter((f) => f.fixed));
    outcome.disputed.push(...judged.filter((f) => !f.fixed));
    if (git('rev-parse', 'HEAD') === before) break;
    found = await review(`${before}..HEAD`, undefined, false);
  }
  // Counted again, because the fixes are part of the change now.
  outcome.person = [...new Set([...personReasons(changedSince(base), process.env.AUTHOR ?? ''), ...attention.person])];
  writeFileSync(`${folder}/event`, verdict(outcome));
  writeFileSync(`${folder}/report.md`, report(outcome));
  console.log(report(outcome));
}

const start = (workflow, ref, inputs) => github('POST', `actions/workflows/${workflow}/dispatches`, { ref, ...(inputs && { inputs }) });

function publish() {
  const { PULL: number, BRANCH: branch, GH_TOKEN: token } = process.env;
  let event = readFileSync(`${folder}/event`, 'utf8');
  if (event === 'SKIP') return console.log('This changes no code, so there is no code review.');
  const sha = git('rev-parse', 'HEAD');
  const pushed = sha !== process.env.HEAD_SHA;
  if (pushed) {
    const { status } = spawnSync('git', ['push', '--quiet', `https://x-access-token:${token}@github.com/${repository}.git`, `HEAD:refs/heads/${branch}`], { stdio: 'inherit' });
    if (status !== 0) {
      if (github('GET', `pulls/${number}`).head.sha !== process.env.HEAD_SHA) return console.log('Someone pushed in the meantime. That push gets its own review.');
      throw new Error('GitHub refused the fixes');
    }
  }
  // GitHub refuses a review longer than 65,536 characters.
  const body = readFileSync(`${folder}/report.md`, 'utf8').slice(0, 60_000);
  const post = (as, text) => github('POST', `pulls/${number}/reviews`, { commit_id: sha, event: as, body: text });
  try {
    post(event, body);
  } catch (error) {
    if (event !== 'APPROVE') throw error;
    event = 'COMMENT';
    post(event, `${body}\nGitHub refused the approval, so this waits for a person to merge it. To allow it, turn on **Allow GitHub Actions to create and approve pull requests** in the repository settings, under **Actions > General**.\n`);
  }
  if (event !== 'REQUEST_CHANGES') {
    for (const old of all(`pulls/${number}/reviews`)) {
      if (old.user?.login === 'github-actions[bot]' && old.state === 'CHANGES_REQUESTED' && old.body.startsWith(reportTitle)) github('PUT', `pulls/${number}/reviews/${old.id}/dismissals`, { event: 'DISMISS', message: 'A later code review found nothing left to fix.' });
    }
  }
  // GitHub starts no checks for a push that a workflow makes, unless the workflow asks for them.
  if (pushed) start('checks.yml', branch, { pull: number });
  if (event === 'APPROVE') start('merge.yml', 'main', { pull: number, sha });
  if (event === 'REQUEST_CHANGES') process.exitCode = 1;
}

async function merge(number, sha) {
  for (let minute = 0; minute < 40; minute++, await wait(60_000)) {
    const pull = github('GET', `pulls/${number}`);
    if (pull.state !== 'open' || pull.draft || pull.base.ref !== 'main' || pull.head.sha !== sha || pull.head.repo?.full_name !== repository) return console.log('This commit is no longer waiting to be merged.');
    const changed = all(`pulls/${number}/files`).flatMap((f) => [{ path: f.filename, lines: f.changes }, ...(f.previous_filename ? [{ path: f.previous_filename, lines: 0 }] : [])]);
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
if (command === 'scope') console.log(codeIn(changedSince(args[0]).map((c) => c.path)).length ? 'code' : 'lessons');
else if (command === 'run') await run();
else if (command === 'publish' && existsSync(`${folder}/event`)) publish();
else if (command === 'merge' && /^\d+$/.test(args[0]) && /^[0-9a-f]{40}$/.test(args[1])) await merge(args[0], args[1]);
else throw new Error('Say what to do: scope <base>, run, publish, or merge <number> <sha>');
