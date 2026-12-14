import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cases, score } from '../evals/run.mjs';

test('evaluation export hides keys and grading distinguishes omissions, extra answers and run errors', () => {
  const { tasks, suite } = JSON.parse(execFileSync(process.execPath, ['evals/run.mjs']));
  assert.equal(tasks.length, 12);
  assert.ok(tasks.every(task => !('answer' in task) && !('skill' in task)));
  const answers = cases.map(({ id, answer }) => ({ id, picks: answer, tokens: 10 }));
  const trial = { suite, agent: 'fixture', model: 'stub', settings: 'default', revision: 'fixture',
    repeat: 1, condition: 'self-test', answers };
  assert.equal(score(trial).passed, 12);
  answers[0].picks = [0, 1, 2];
  answers[1].picks = [];
  answers[2].error = 'unavailable';
  const report = score(trial);
  assert.equal(report.passed, 9);
  assert.deepEqual(report.errors, ['handoff']);
  assert.equal(report.metrics.tokens, 110);
  assert.equal(report.metrics.costUsd, null);
  assert.ok(report.choicePrecision < 1 && report.choiceRecall < 1);
  answers[0].picks = [1, 1];
  assert.throws(() => score(trial), /Invalid selection/);
});
