import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../bin/install.mjs', import.meta.url));
const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));
const expected = pkg.files.filter(entry => entry !== 'bin/').map(entry => entry.slice(0, -1)).sort();

function project(t) {
  const root = mkdtempSync(join(tmpdir(), 'Toolbox install '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  return root;
}

function run(cwd, ...args) {
  const result = spawnSync(process.execPath, [cli, ...args], {
    cwd, encoding: 'utf8', env: { ...process.env, HOME: cwd, USERPROFILE: cwd },
  });
  if (result.error) throw result.error;
  return result;
}

test('the default and global installs include the entire skill inventory', t => {
  for (const args of [[], ['--global']]) {
    const root = project(t);
    const result = run(root, ...args);
    assert.equal(result.status, 0, result.stderr);
    const target = join(root, '.agents', 'skills');
    assert.deepEqual(readdirSync(target).filter(name => !name.startsWith('.')), expected);
    for (const name of expected) assert.ok(existsSync(join(target, name, 'SKILL.md')));
    for (const path of ['apple-design/references/hig', 'design-frontend/references/apple/hig']) {
      assert.deepEqual(readdirSync(join(target, path)), ['liquid-glass.md']);
    }
  }
});

test('preview and install only the named skills in a directory with spaces', t => {
  const root = project(t);
  const args = ['--skill', 'lean', '--dir', 'my skills', '--skill', 'handoff'];
  const preview = run(root, ...args, '--dry-run');
  assert.equal(preview.status, 0, preview.stderr);
  assert.match(preview.stdout, /lean/);
  assert.deepEqual(readdirSync(root), []);
  const result = run(root, ...args);
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(readdirSync(join(root, 'my skills')).filter(name => !name.startsWith('.')), ['handoff', 'lean']);
  const conflict = run(root, '--dir', 'my skills', '--skill', 'pr-review', '--skill', 'lean');
  assert.equal(conflict.status, 1);
  assert.match(conflict.stderr, /already exists/);
  assert.ok(!existsSync(join(root, 'my skills', 'pr-review')));
});

test('usage errors and inspection are side effect free', t => {
  const root = project(t);
  for (const args of [['--dir'], ['--dir', '--global'], ['--dir', '.','--global'],
    ['--skill'], ['--skill', '../lean'], ['--skill', 'unknown'], ['--bad'], ['--global', '--global']]) {
    assert.equal(run(root, ...args).status, 1, args.join(' '));
  }
  assert.match(run(root, '-h').stdout, /--skill/);
  const result = run(root, '--list');
  assert.equal(result.status, 0, result.stderr);
  for (const name of expected) assert.ok(result.stdout.includes(name));
  assert.deepEqual(readdirSync(root), []);
});
