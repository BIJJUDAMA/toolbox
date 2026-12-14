import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const verifier = fileURLToPath(new URL(
  '../development-workflow/references/run-subagent-workflow/scripts/verify-ledger.mjs', import.meta.url,
));
const baseline = 'a'.repeat(40);
const api = 'b'.repeat(40);
const ui = 'c'.repeat(40);
const head = 'd'.repeat(64);

function ledger() {
  function reviewed(base, candidate, authors) {
    return {
      candidate, authors,
      checks: { candidate, passed: true, evidence: 'node --test passed' },
      review: { base, candidate, reviewer: 'reviewer', verdict: 'approved' },
    };
  }
  const integration = { includes: { api, ui }, ...reviewed(baseline, head, ['integrator']) };
  integration.checks.smoke = 'opened dashboard with sample data';
  return {
    version: 1, baseline,
    tasks: [
      { id: 'api', dependsOn: {}, base: baseline, ...reviewed(baseline, api, ['author', 'fixer']) },
      { id: 'ui', dependsOn: { api }, base: api, ...reviewed(api, ui, ['builder']) },
    ],
    integration,
  };
}

function check(t, data, exitCode, expected = head) {
  const folder = mkdtempSync(join(tmpdir(), 'workflow ledger-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  const file = join(folder, 'run.json');
  writeFileSync(file, typeof data === 'string' ? data : JSON.stringify(data));
  const args = expected === '--resume' ? ['--resume', file] : [file, expected];
  const result = spawnSync(process.execPath, [verifier, ...args], { encoding: 'utf8' });
  assert.ifError(result.error);
  assert.equal(result.status, exitCode, result.stderr || result.stdout);
  return JSON.parse(result.stdout);
}

test('only the independently reviewed, tested, integrated revision passes', (t) => {
  const data = ledger();
  const result = check(t, data, 0);
  assert.equal(result.complete, true);
  assert.deepEqual(result.tasks, { api: 'accepted', ui: 'accepted' });
  assert.match(check(t, data, 2, ui).error, /expected revision/);
  assert.match(check(t, data, 2, 'HEAD').error, /revision/);
  delete data.integration.review;
  assert.equal(check(t, data, 1).integration, 'needs-review');
  delete data.integration;
  assert.equal(check(t, data, 1).integration, 'ready');
});

test('documented examples work through the CLI, including a partially started run', (t) => {
  const guide = readFileSync(join(dirname(verifier), '..', 'ledger.md'), 'utf8');
  const [initial, finished] = [...guide.matchAll(/```json\s+([\s\S]*?)```/g)].map(match => JSON.parse(match[1]));
  assert.deepEqual(check(t, initial, 0, '--resume').tasks, { api: 'ready', ui: 'blocked' });
  initial.tasks[0].base = baseline;
  assert.equal(check(t, initial, 0, '--resume').tasks.api, 'in-progress');
  assert.equal(check(t, finished, 0, api).complete, true);
  assert.equal(check(t, finished, 0, '--resume').complete, false);
});

test('resume separates ready work, blocked dependents and missing evidence', (t) => {
  const data = ledger();
  delete data.integration;
  delete data.tasks[0].review;
  data.tasks[1] = { id: 'ui', dependsOn: { api: null } };
  data.tasks.push({ id: 'docs', dependsOn: {} });
  const result = check(t, data, 0, '--resume');
  assert.deepEqual(result.tasks, { api: 'needs-review', ui: 'blocked', docs: 'ready' });
  assert.equal(result.integration, 'blocked');
  assert.equal(result.complete, false);
  data.tasks[0] = ledger().tasks[0];
  assert.equal(check(t, data, 0, '--resume').tasks.ui, 'ready');
  data.tasks[0].checks.passed = false;
  assert.equal(check(t, data, 1).tasks.api, 'checks-failed');
  delete data.tasks[0].checks;
  assert.equal(check(t, data, 1).tasks.api, 'needs-checks');
});

test('review objections keep acceptance pending', (t) => {
  const data = ledger();
  for (const verdict of ['changes-requested', 'insufficient-evidence']) {
    data.integration.review.verdict = verdict;
    assert.equal(check(t, data, 1).integration, verdict);
  }
});

test('invalid or stale records fail closed, including during resume', (t) => {
  for (const [reason, mutate] of [
    [/duplicate/, d => { d.tasks[1].id = 'api'; }],
    [/earlier/, d => { d.tasks.reverse(); }],
    [/earlier/, d => { d.tasks[0].dependsOn = { missing: null }; }],
    [/earlier/, d => { d.tasks[0].dependsOn = { api: null }; }],
    [/prerequisite/, d => { delete d.tasks[0].review; }],
    [/prerequisite/, d => { d.tasks[1].dependsOn.api = ui; }],
    [/independent/, d => { d.tasks[0].review.reviewer = 'Fixer'; }],
    [/independent/, d => { d.integration.review.reviewer = 'author'; }],
    [/independent/, d => { d.integration.review.reviewer = 'integrator'; }],
    [/review/, d => { d.tasks[0].review.candidate = ui; }],
    [/review/, d => { d.integration.review.base = api; }],
    [/review/, d => { d.integration.review.candidate = ui; }],
    [/checks/, d => { d.tasks[1].checks.candidate = api; }],
    [/checks/, d => { d.integration.checks.candidate = ui; }],
    [/smoke/, d => { delete d.integration.checks.smoke; }],
    [/includes/, d => { d.integration.includes.api = ui; }],
    [/includes/, d => { delete d.integration.includes.api; }],
    [/includes/, d => { d.integration.includes.other = ui; }],
  ]) {
    const data = ledger();
    mutate(data);
    assert.match(check(t, data, 2, '--resume').error, reason);
  }
  assert.equal(check(t, '{', 2).complete, false);
});
