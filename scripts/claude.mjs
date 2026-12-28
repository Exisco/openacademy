// Asks Claude Code one question. Gives back the answer as data that fits the schema, or as text if there is no schema.
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';

/**
 * Without `tools` it gets none, and an empty folder, so it sees only the prompt. No settings are read from the
 * project, because a pull request could change those. `system` replaces Claude Code's own instructions, and `append` adds to them.
 */
export function askClaude({ prompt, schema, model = 'opus', system, append, tools = '', allow = [], cwd = tmpdir(), minutes = 10 }) {
  const args = ['-p', '--model', model, '--output-format', 'json', '--tools', tools, '--strict-mcp-config', '--setting-sources', '', '--no-session-persistence',
    ...(schema ? ['--json-schema', JSON.stringify(schema)] : []), ...(system ? ['--system-prompt', system] : []), ...(append ? ['--append-system-prompt', append] : []), ...(allow.length ? ['--allowedTools', allow.join(',')] : [])];
  return new Promise((resolve, reject) => {
    const claude = spawn('claude', args, { cwd, stdio: ['pipe', 'pipe', 'inherit'], timeout: minutes * 60_000 });
    let out = '';
    claude.stdout.on('data', (data) => { out += data; });
    claude.on('error', reject);
    claude.on('close', () => {
      try {
        const reply = JSON.parse(out);
        const answer = schema ? reply.structured_output : reply.result;
        if (reply.is_error || !answer) throw new Error(reply.result || 'No answer');
        resolve(answer);
      } catch (error) {
        reject(new Error(`Claude Code didn't answer: ${error.message}`));
      }
    });
    // If it stops before it has read everything, "close" reports that. Without this, the broken pipe would end the whole script.
    claude.stdin.on('error', () => {});
    claude.stdin.end(prompt);
  });
}

/** The answers are compared with the key by code, so a lighter model does, and it sees with other eyes than the writer's. */
export const modelFor = (checker) => process.env.LESSON_CHECK_MODEL || (checker === 'answers' ? 'sonnet' : 'opus');
/** Asks one question of the lesson check. */
export const askChecker = ({ checker, prompt, schema }) =>
  askClaude({ prompt, schema, model: modelFor(checker), system: 'You are a careful reviewer of school lessons. Answer only in the format asked for.' });
