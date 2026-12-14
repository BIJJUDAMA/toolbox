import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execute = promisify(execFile);
let active = false;

export async function delegate(prompt, { seconds = 300, signal, model } = {}, run = execute) {
  if (active) throw new Error('A delegation is already running in this process');
  if (!prompt?.trim() || !Number.isInteger(seconds) || seconds < 1 || seconds > 3600) {
    throw new Error('Supply a prompt and a timeout of 1 to 3600 seconds');
  }
  const args = ['--print', '--output-format', 'json', '--print-timeout', seconds + 's'];
  if (model) args.push('--model', model);
  args.push('--', prompt);
  const started = Date.now();
  active = true;
  try {
    const { stdout } = await run('agy', args, {
      signal, timeout: (seconds + 5) * 1000, windowsHide: true, maxBuffer: 4 * 1024 * 1024,
    });
    const result = JSON.parse(stdout);
    if (result.status !== 'SUCCESS' || typeof result.response !== 'string' || !result.response.trim()) {
      throw new Error('Incomplete delegation');
    }
    return {
      conversation: result.conversation_id ?? null, model: model ?? null,
      elapsedMs: Date.now() - started, usage: result.usage ?? null,
      response: result.response, structured: result.structured_output ?? null,
    };
  } catch (error) {
    // execFile errors may contain the entire prompt and agent output.
    const reason = error.killed ? 'timeout or cancellation' : error.code ?? 'invalid or incomplete result';
    throw new Error('Antigravity failed (' + reason + ')');
  } finally {
    active = false;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const controller = new AbortController();
  process.once('SIGINT', () => controller.abort());
  process.once('SIGTERM', () => controller.abort());
  try {
    const [prompt, seconds = '300', model] = process.argv.slice(2);
    console.log(JSON.stringify(await delegate(prompt, { seconds: Number(seconds), model, signal: controller.signal })));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
