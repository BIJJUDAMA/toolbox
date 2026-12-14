import assert from 'node:assert/strict';
import test from 'node:test';
import { delegate } from '../antigravity-method/scripts/run.mjs';

test('delegation preserves one literal prompt and rejects incomplete output', async t => {
  const prompt = 'Check "two words" & exit';
  let stdout = JSON.stringify({ status: 'SUCCESS', response: 'done', usage: { input_tokens: 42 } });
  const fake = t.mock.fn(async () => ({ stdout }));
  const run = input => delegate(input, {}, fake);
  const pending = run(prompt);
  await assert.rejects(run(prompt), /already running/);
  const result = await pending;
  assert.equal(result.usage.input_tokens, 42);
  const [exe, args, options] = fake.mock.calls[0].arguments;
  assert.equal(exe, 'agy');
  assert.equal(args.at(-1), prompt);
  assert.equal(options.timeout, 305000);
  for (stdout of ['{', '{}', '{"status":"ERROR","response":"partial"}']) {
    await assert.rejects(run(prompt), /incomplete/);
  }
  fake.mock.mockImplementation(async () => { throw Object.assign(new Error(prompt), { killed: true }); });
  await assert.rejects(run(prompt), { message: 'Antigravity failed (timeout or cancellation)' });
  await assert.rejects(delegate(''), /Supply a prompt/);
});
