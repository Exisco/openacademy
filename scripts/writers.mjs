// The GitHub account of the teacher who sent a lesson. We keep no list of these: the lesson's own history on GitHub leads to the issue it came in.
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { pathOf } from '../src/review/approvals.ts';
import { issueOf } from '../src/submit/issue.ts';
import { all, github, repository } from './github.mjs';

const known = new Map();
/** Nothing for a lesson by Mulat or our team, or one that didn't come in as an issue. */
export function writerOf(plan) {
  if (!known.has(plan.id)) known.set(plan.id, find(pathOf('lesson', plan)));
  return known.get(plan.id);
}

function find(path) {
  const author = /^author: (\S+)$/m.exec(readFileSync(path, 'utf8'))[1];
  const { ai, team } = parse(readFileSync(`src/content/contributors/${author}.yaml`, 'utf8'));
  if (ai || team) return undefined;
  // Newest first, because a lesson can be taken out and written again by someone else.
  for (const { sha } of all(`commits?sha=main&path=${encodeURIComponent(path)}`)) {
    const from = github('GET', `commits/${sha}/pulls`).find((p) => p.merged_at && p.head.repo?.full_name === repository && issueOf(p.head.ref));
    const user = from && github('GET', `issues/${issueOf(from.head.ref)}`).user;
    if (user) return { id: user.id, login: user.login };
  }
  return undefined;
}
