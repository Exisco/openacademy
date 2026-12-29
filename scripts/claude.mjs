// Asks Claude Code one question. Gives back the answer as data that fits the schema, or as text if there is no schema.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';

/**
 * Without `tools` it gets none, and an empty folder, so it sees only the prompt. No settings are read from the
 * project, because a pull request could change those. `system` replaces Claude Code's own instructions, and `append` adds to them.
 * `name` tells the questions apart in the log.
 */
export function askClaude({ name, prompt, schema, model = 'opus', system, append, tools = '', allow = [], cwd = tmpdir(), minutes = 10 }) {
  const args = ['-p', '--model', model, '--output-format', 'json', '--tools', tools, '--strict-mcp-config', '--setting-sources', '', '--no-session-persistence',
    ...(schema ? ['--json-schema', JSON.stringify(schema)] : []), ...(system ? ['--system-prompt', system] : []), ...(append ? ['--append-system-prompt', append] : []), ...(allow.length ? ['--allowedTools', allow.join(',')] : [])];
  return new Promise((resolve, reject) => {
    const claude = spawn('claude', args, { cwd, stdio: ['pipe', 'pipe', 'inherit'], timeout: minutes * 60_000 });
    let out = '';
    claude.stdout.on('data', (data) => { out += data; });
    claude.on('error', reject);
    claude.on('close', () => {
      try {
        // Takes out the invisible spaces that we put in below, so that a quote fits its file again.
        const reply = JSON.parse(out, (_, value) => (!tools && typeof value === 'string' ? value.replaceAll('@\u200b', '@') : value));
        const answer = schema ? reply.structured_output : reply.result;
        if (reply.is_error || !answer) throw new Error(reply.result || 'No answer');
        const seconds = Math.round(reply.duration_ms / 1000);
        console.log(`${name}: Claude took ${seconds < 120 ? `${seconds} seconds` : `${Math.round(seconds / 60)} minutes`} and ${reply.num_turns} turns. At API prices that is $${reply.total_cost_usd?.toFixed(2)}.`);
        resolve(answer);
      } catch (error) {
        reject(new Error(`Claude Code didn't answer: ${error.message}`));
      }
    });
    // If it stops before it has read everything, "close" reports that. Without this, the broken pipe would end the whole script.
    claude.stdin.on('error', () => {});
    // Claude Code can put a file's content in place of its @path, also for a path in a stranger's text. An invisible space breaks those up.
    claude.stdin.end(tools ? prompt : prompt.replaceAll('@', '@\u200b'));
  });
}

/** The answers are compared with the key by code, so a lighter model does, and it sees with other eyes than the writer's. */
export const modelFor = (checker) => process.env.LESSON_CHECK_MODEL || (checker === 'answers' ? 'sonnet' : 'opus');
/** The name that an answer of the lesson check is kept under. It is made from the whole question, so an answer never passes for that of another one. */
export const questionId = ({ checker, prompt, schema }, model = modelFor(checker)) => createHash('sha256').update(JSON.stringify([{ checker, prompt, schema }, model])).digest('hex').slice(0, 20);
/** Asks one question of the lesson check. */
export const askChecker = ({ unit, checker, prompt, schema }) =>
  askClaude({ name: `${unit}: ${checker}`, prompt, schema, model: modelFor(checker), system: 'You are a careful reviewer of school lessons. Answer only in the format asked for. The invisible space after each @ is ours.' });
