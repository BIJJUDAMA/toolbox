import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const raw = readFileSync(new URL('cases.json', import.meta.url), 'utf8').replaceAll('\r\n', '\n');
export const cases = JSON.parse(raw);
const suite = createHash('sha256').update(raw).digest('hex');

export function score(trial) {
  const { answers, condition, agent, model, repeat, revision, settings } = trial;
  if (trial.suite !== suite || ![agent, model, condition, revision, settings].every(x => typeof x === 'string' && x.trim())
      || !Number.isInteger(repeat) || repeat < 1 || !Array.isArray(answers) || answers.length !== cases.length) {
    throw new Error('Supply matching suite, run metadata and one answer per task');
  }
  const failed = [];
  const errors = [];
  const metrics = { tokens: 0, elapsedMs: 0, costUsd: 0 };
  let selected = 0;
  let expected = 0;
  let correct = 0;
  for (const { id, options, answer } of cases) {
    const row = answers.find(item => item.id === id);
    if (!row) throw new Error('Missing answer for ' + id);
    if (row.error) {
      errors.push(id);
      continue;
    }
    const picks = row.picks;
    if (!Array.isArray(picks) || new Set(picks).size !== picks.length ||
        picks.some(i => !Number.isInteger(i) || i < 0 || i >= options.length)) {
      throw new Error('Invalid selection for ' + id);
    }
    const matches = picks.filter(i => answer.includes(i)).length;
    selected += picks.length;
    expected += answer.length;
    correct += matches;
    if (matches !== answer.length || matches !== picks.length) failed.push(id);
    for (const key of Object.keys(metrics)) {
      if (row[key] == null) metrics[key] = null;
      else if (!Number.isFinite(row[key]) || row[key] < 0) throw new Error('Invalid metric ' + key);
      else if (metrics[key] !== null) metrics[key] += row[key];
    }
  }
  const graded = cases.length - errors.length;
  return { suite, condition, agent, model, settings, revision, repeat, graded,
    passed: graded - failed.length, failed, errors,
    choicePrecision: selected ? correct / selected : null,
    choiceRecall: expected ? correct / expected : null,
    metrics: graded ? metrics : null };
}

if (fileURLToPath(import.meta.url) === process.argv[1]) {
  const paths = process.argv.slice(2);
  if (!paths.length) {
    console.log(JSON.stringify({ suite, tasks: cases.map(({ id, task, options }) => ({
      id, prompt: task + '\n' + options.map((opt, i) => i + '. ' + opt).join('\n')
        + '\nReply only with a JSON array of all correct zero-based indices.',
    })) }, null, 2));
  } else {
    const runs = paths.map(path => score(JSON.parse(readFileSync(path, 'utf8'))));
    for (const run of runs) console.log(JSON.stringify(run));
    if (runs.some(run => run.errors.length || run.failed.length)) process.exitCode = 1;
  }
}
