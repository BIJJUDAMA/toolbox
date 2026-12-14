import { readFileSync } from 'node:fs';

const usage = 'Usage: node verify-ledger.mjs --resume FILE | FILE EXPECTED_REVISION';

function requireThat(condition, message) {
  if (!condition) throw new Error(message);
}

function record(value, label) {
  requireThat(value && typeof value === 'object' && !Array.isArray(value), `${label} must be an object`);
  return value;
}

function text(value, label) {
  requireThat(typeof value === 'string' && value.trim() && value === value.trim(), `Invalid ${label}`);
  return value;
}

function revision(value, label) {
  requireThat(/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/.test(text(value, label)) && !/^0+$/.test(value),
    `${label} must be a full revision or patch digest`);
}

function reviewState(item, label, base, contributors) {
  revision(item.candidate, `${label} candidate`);
  const integrated = label === 'integration';
  requireThat(Array.isArray(item.authors) && (integrated || item.authors.length),
    `${label} must list authors and fixers`);
  const authors = item.authors.map(name => text(name, `${label} author`).toLowerCase());
  for (const author of authors) contributors.add(author);

  if ('review' in item) {
    const review = record(item.review, `${label} review`);
    requireThat(review.base === base && review.candidate === item.candidate, `${label} review is stale`);
    const reviewer = text(review.reviewer, `${label} reviewer`).toLowerCase();
    requireThat(integrated ? !contributors.has(reviewer) : !authors.includes(reviewer),
      `${label} reviewer must be independent`);
    requireThat(['approved', 'changes-requested', 'insufficient-evidence'].includes(review.verdict),
      `${label} has an unknown review verdict`);
  }

  if (!('checks' in item)) return 'needs-checks';
  const checks = record(item.checks, `${label} checks`);
  requireThat(checks.candidate === item.candidate, `${label} checks are stale`);
  requireThat(typeof checks.passed === 'boolean', `${label} checks.passed must be boolean`);
  text(checks.evidence, `${label} checks.evidence`);
  if (!checks.passed) return 'checks-failed';
  if (integrated) text(checks.smoke, 'integration checks.smoke');
  if (!item.review) return 'needs-review';
  return item.review.verdict === 'approved' ? 'accepted' : item.review.verdict;
}

function verify(data, expected) {
  requireThat(data?.version === 1 && Array.isArray(data.tasks) && data.tasks.length,
    'Expected a version 1 ledger with tasks');
  revision(data.baseline, 'baseline');
  if (expected) revision(expected, 'expected revision');
  const tasks = new Map();
  const accepted = new Map();
  const contributors = new Set();

  for (const task of data.tasks) {
    const id = text(record(task, 'task').id, 'task id');
    requireThat(!tasks.has(id), `duplicate task ${id}`);
    const started = ['base', 'candidate', 'checks', 'review'].some(key => key in task);
    let blocked = false;
    for (const [dep, pin] of Object.entries(record(task.dependsOn, `${id} dependsOn`))) {
      requireThat(tasks.has(dep), `${id} must depend on an earlier task: ${dep}`);
      if (!accepted.has(dep)) blocked = true;
      if (started || pin !== null) {
        requireThat(accepted.has(dep) && pin === accepted.get(dep), `${id} has an unaccepted or stale prerequisite: ${dep}`);
      }
    }
    if (!started) {
      tasks.set(id, blocked ? 'blocked' : 'ready');
      continue;
    }
    revision(task.base, `${id} base`);
    if (!('candidate' in task) && !('checks' in task) && !('review' in task)) {
      tasks.set(id, 'in-progress');
      continue;
    }
    const state = reviewState(task, `task ${id}`, task.base, contributors);
    if (state === 'accepted') accepted.set(id, task.candidate);
    tasks.set(id, state);
  }

  let integration = accepted.size === tasks.size ? 'ready' : 'blocked';
  if ('integration' in data) {
    requireThat(integration === 'ready', 'Integration requires every task to be accepted');
    const item = record(data.integration, 'integration');
    const includes = record(item.includes, 'integration includes');
    requireThat(Object.keys(includes).length === accepted.size &&
      [...accepted].every(([id, pin]) => includes[id] === pin), 'integration includes must match all accepted candidates');
    requireThat(!expected || expected === item.candidate, 'Integration does not match the expected revision');
    integration = reviewState(item, 'integration', data.baseline, contributors);
  }
  return { tasks: Object.fromEntries(tasks), integration, complete: Boolean(expected) && integration === 'accepted' };
}

const args = process.argv.slice(2);
if (args.length === 1 && args[0] === '--help') {
  console.log(usage);
} else {
  try {
    requireThat(args.length === 2 && args[1], usage);
    const resume = args[0] === '--resume';
    const file = resume ? args[1] : args[0];
    const result = verify(JSON.parse(readFileSync(file, 'utf8')), resume ? undefined : args[1]);
    console.log(JSON.stringify(result));
    if (!resume && !result.complete) process.exitCode = 1;
  } catch (error) {
    console.log(JSON.stringify({ complete: false, error: error.message }));
    process.exitCode = 2;
  }
}
