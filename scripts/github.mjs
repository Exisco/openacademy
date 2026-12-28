// GitHub and Git for the scripts that look after teachers' issues.
import { execFileSync } from 'node:child_process';
import { previewIn } from '../src/review/corrections.ts';

export const repository = process.env.GITHUB_REPOSITORY || 'Exisco/openacademy';
export const [owner] = repository.split('/');

export function github(method, path, body) {
  const out = execFileSync('gh', ['api', '-X', method, `repos/${repository}/${path}`, ...(body ? ['--input', '-'] : [])], { encoding: 'utf8', input: body && JSON.stringify(body), maxBuffer: 64 * 1024 * 1024 });
  return out ? JSON.parse(out) : undefined;
}
export function all(path) {
  const found = [];
  for (let page = 1; ; page++) {
    const next = github('GET', `${path}${path.includes('?') ? '&' : '?'}per_page=100&page=${page}`);
    found.push(...next);
    if (next.length < 100) return found;
  }
}
export const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
/** A file as it is in a commit, or nothing if it isn't there. */
export function fileAt(commit, path) {
  try {
    return execFileSync('git', ['show', `${commit}:${path}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    return undefined;
  }
}
/** The preview of our own pull request, once every check is green and the AI check left a review in one of these states. */
export function checkedPreview({ number, head: { sha } }, ...states) {
  const { check_runs: runs } = github('GET', `commits/${sha}/check-runs?per_page=100`);
  const green = ['All checks', 'AI lesson check'].every((name) => runs.some((r) => r.name === name)) && runs.every((r) => r.conclusion === 'success');
  const last = all(`pulls/${number}/reviews`).findLast((r) => r.user?.login === 'github-actions[bot]' && r.commit_id === sha && r.body.startsWith('## AI check'));
  return green && states.includes(last?.state) ? previewIn(all(`issues/${number}/comments`), sha) : undefined;
}
