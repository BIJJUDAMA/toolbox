import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const scripts = new URL('../development-workflow/references/run-subagent-workflow/scripts/', import.meta.url);
const bash = process.platform === 'win32'
  ? join(process.env.ProgramFiles, 'Git', 'bin', 'bash.exe')
  : 'bash';

function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'workflow helpers-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const env = { ...process.env, SDD_RUN_ID: '', GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
  // Never let a parent Git hook redirect the fixture's writes to its own repository.
  for (const key of ['GIT_DIR', 'GIT_INDEX_FILE', 'GIT_WORK_TREE', 'GIT_COMMON_DIR', 'GIT_OBJECT_DIRECTORY']) {
    delete env[key];
  }
  function run(program, args, status = 0) {
    const result = spawnSync(program, args, { cwd, env, encoding: 'utf8' });
    assert.ifError(result.error);
    assert.equal(result.status, status, result.stderr || result.stdout);
    return result.stdout.trim();
  }
  const git = (...args) => run('git', args);
  const helper = (script, args, status) => run(bash, [
    fileURLToPath(new URL(script, scripts)).replaceAll('\\', '/'), ...args,
  ], status);
  function workspace(plan) {
    const path = helper('sdd-workspace', [plan]);
    return join(cwd, '.workflow', 'sdd', basename(path));
  }
  git('init', '-q', '--template=');
  git('config', 'user.name', 'Test');
  git('config', 'user.email', 'test@example.invalid');
  return { cwd, env, git, helper, workspace };
}

test('same-named plans and independent runs keep separate, resumable workspaces', (t) => {
  const { cwd, env, helper, workspace, git } = fixture(t);
  for (const dir of ['first plan', 'second']) {
    mkdirSync(join(cwd, dir));
    writeFileSync(join(cwd, dir, 'plan.md'), `### Task 1: ${dir}\n`);
    helper('task-brief', [`${dir}/plan.md`, '1']);
  }

  const first = workspace('first plan/plan.md');
  assert.notEqual(first, workspace('second/plan.md'));
  assert.match(readFileSync(join(first, 'task-1-brief.md'), 'utf8'), /first plan/);
  assert.equal(first, workspace('./second/../first plan/plan.md'));
  assert.equal(first, workspace(join(cwd, 'first plan', 'plan.md').replaceAll('\\', '/')));
  writeFileSync(join(cwd, 'first plan', 'plan.md'), '### Task 1: updated\n');
  assert.equal(first, workspace('first plan/plan.md'));
  if (process.platform !== 'win32') {
    symlinkSync('first plan/plan.md', join(cwd, 'alias.md'));
    assert.equal(first, workspace('alias.md'));
  }

  env.SDD_RUN_ID = 'parallel-1';
  const parallel = workspace('first plan/plan.md');
  assert.notEqual(first, parallel);
  helper('task-brief', ['first plan/plan.md', '1']);
  assert.match(readFileSync(join(parallel, 'task-1-brief.md'), 'utf8'), /updated/);
  env.SDD_RUN_ID = 'parallel-2';
  assert.notEqual(parallel, workspace('first plan/plan.md'));
  env.SDD_RUN_ID = 'parallel-1';
  assert.equal(parallel, workspace('first plan/plan.md'));
  assert.equal(git('status', '--porcelain', '--', '.workflow'), '');
});

test('briefs respect numbered headings, fenced examples and explicit output paths', (t) => {
  const { cwd, helper } = fixture(t);
  writeFileSync(join(cwd, 'plan.md'), [
    '# Task 10: other', '### Task 1: first', '```md', '# Task 2: example', '```', 'body', '### Task 2: next',
  ].join('\n'));
  helper('task-brief', ['plan.md', '1', 'custom brief.md']);
  assert.equal(readFileSync(join(cwd, 'custom brief.md'), 'utf8'),
    '### Task 1: first\n```md\n# Task 2: example\n```\nbody\n');
  helper('task-brief', ['plan.md', '99'], 3);
  helper('sdd-workspace', ['missing.md'], 2);
});

test('workspace setup preserves existing ignore rules and treats run IDs as data', (t) => {
  const { cwd, env, git, helper, workspace } = fixture(t);
  const base = join(cwd, '.workflow', 'sdd');
  mkdirSync(base, { recursive: true });
  writeFileSync(join(base, '.gitignore'), 'local-only.txt\n');
  writeFileSync(join(cwd, 'plan.md'), '# Task 1: sample\n');
  env.SDD_RUN_ID = '../../another/path';
  helper('task-brief', ['plan.md', '1']);
  const dir = workspace('plan.md');
  assert.match(basename(dir), /^plan-[a-f0-9]{20}$/);
  assert.equal(readFileSync(join(base, '.gitignore'), 'utf8'), 'local-only.txt\n');
  git('check-ignore', '-q', '--', join(dir, 'task-1-brief.md'));
});

test('review packages cover the whole committed range in the same run workspace', (t) => {
  const { cwd, env, git, helper, workspace } = fixture(t);
  env.SDD_RUN_ID = 'review';
  writeFileSync(join(cwd, 'plan.md'), '# Plan\n');
  for (const value of ['baseline', 'first', 'second']) {
    writeFileSync(join(cwd, value), `${value} change\n`);
    git('add', '--', value);
    git('commit', '-q', '-m', value);
  }
  const base = git('rev-parse', '--short', 'HEAD~2');
  const head = git('rev-parse', '--short', 'HEAD');
  helper('review-package', ['plan.md', 'HEAD~2', 'HEAD']);
  const diff = readFileSync(join(workspace('plan.md'), `review-${base}..${head}.diff`), 'utf8');
  assert.equal(diff.split('\n')[0], `# Review package: ${git('rev-parse', base)}..${git('rev-parse', head)}`);
  assert.match(diff, /\+first change/);
  assert.match(diff, /\+second change/);
  assert.doesNotMatch(diff, /\+baseline change/);
  helper('review-package', ['plan.md', base, head, 'custom.diff']);
  assert.equal(readFileSync(join(cwd, 'custom.diff'), 'utf8'), diff);
  helper('review-package', ['plan.md', 'missing', head], 2);
});
