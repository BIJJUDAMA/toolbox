import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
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
  for (const args of [['--dir'], ['--dir', '--global'], ['--dir', '.', '--global'],
    ['--skill'], ['--skill', '../lean'], ['--skill', 'unknown'], ['--bad'], ['--global', '--global']]) {
    assert.equal(run(root, ...args).status, 1, args.join(' '));
  }
  assert.match(run(root, '-h').stdout, /--skill/);
  const result = run(root, '--list');
  assert.equal(result.status, 0, result.stderr);
  for (const name of expected) assert.ok(result.stdout.includes(name));
  assert.deepEqual(readdirSync(root), []);
});

test('updates track just the selected skills and preserve local edits and unmanaged folders', t => {
  const root = project(t);
  const dest = join(root, '.agents', 'skills');
  const manifest = join(dest, '.toolbox.json');
  const initial = run(root, '--skill', 'lean');
  assert.equal(initial.status, 0, initial.stderr);
  const added = run(root, '--update', '--skill', 'handoff');
  assert.equal(added.status, 0, added.stderr);
  const state = readFileSync(manifest, 'utf8');
  assert.deepEqual(Object.keys(JSON.parse(state).skills).sort(), ['handoff', 'lean']);
  assert.match(run(root, '--list', '--skill', 'lean').stdout, /lean \d+\.\d+\.\d+/);
  const extra = join(dest, 'lean', 'notes.md');
  writeFileSync(extra, 'keep this');
  const conflict = run(root, '--update', '--skill', 'pr-review', '--skill', 'lean');
  assert.match(conflict.stderr, /Local changes/);
  assert.ok(!existsSync(join(dest, 'pr-review')));
  assert.match(run(root, '--list', '--skill', 'lean').stdout, /modified/);
  assert.equal(readFileSync(extra, 'utf8'), 'keep this');
  mkdirSync(join(dest, 'pr-review'));
  const adoption = run(root, '--update', '--adopt', '--skill', 'pr-review');
  assert.match(adoption.stderr, /Unmanaged skill/);
  assert.equal(readFileSync(manifest, 'utf8'), state);
});

test('a second writer and recovery both respect a live lock', t => {
  const root = project(t);
  const lock = join(root, '.agents', 'skills', '.toolbox-install');
  mkdirSync(lock, { recursive: true });
  writeFileSync(join(lock, 'pid-' + process.pid + '-' + randomUUID()), '');
  assert.match(run(root, '--skill', 'lean').stderr, /in progress/);
  assert.match(run(root, '--recover').stderr, /still running/);
  assert.ok(existsSync(lock));
});

function runWithHook(root, source, ...args) {
  writeFileSync(join(root, 'interrupt.mjs'), `
    import fs from 'node:fs/promises';
    import { syncBuiltinESMExports } from 'node:module';
    import { basename, dirname, join } from 'node:path';
    const { rename, writeFile } = fs;
    ${source}
    syncBuiltinESMExports();
  `);
  return spawnSync(process.execPath, ['--import', './interrupt.mjs', cli, ...args],
    { cwd: root, encoding: 'utf8' });
}

test('an exit while recording ownership never publishes an ownerless lock', t => {
  const root = project(t);
  const interrupted = runWithHook(root, `
    fs.writeFile = async (path, ...args) => {
      if (basename(path).startsWith('pid')) process.exit(83);
      return writeFile(path, ...args);
    };
  `, '--skill', 'lean');
  assert.equal(interrupted.status, 83);
  const retry = run(root, '--skill', 'lean');
  assert.equal(retry.status, 0, retry.stderr);
});

test('a delayed recovery cannot take over a new owner', t => {
  const root = project(t);
  const work = join(root, '.agents', 'skills', '.toolbox-install');
  mkdirSync(work, { recursive: true });
  const exited = spawnSync(process.execPath, ['-e', '']);
  writeFileSync(join(work, 'pid-' + exited.pid + '-' + randomUUID()), '');
  const competing = 'pid-' + process.pid + '-' + randomUUID();
  const result = runWithHook(root, `
    fs.rename = async (from, to) => {
      if (basename(from).startsWith('pid-')) await rename(from, join(dirname(from), '${competing}'));
      await rename(from, to);
    };
  `, '--recover');
  assert.equal(result.status, 1);
  assert.ok(existsSync(join(work, competing)));
});

test('an edit racing the backup rename is restored with the original', t => {
  const root = project(t);
  assert.equal(run(root, '--skill', 'lean').status, 0);
  const result = runWithHook(root, `
    fs.rename = async (from, to) => {
      if (basename(dirname(to)) === 'old' && basename(from) === 'lean') {
        await writeFile(join(from, 'notes.md'), 'last second change');
      }
      await rename(from, to);
    };
  `, '--skill', 'lean', '--update');
  assert.equal(result.status, 1);
  assert.match(result.stderr, /changed/);
  assert.equal(readFileSync(join(root, '.agents', 'skills', 'lean', 'notes.md'), 'utf8'), 'last second change');
});

// Interpose only in a disposable child, after one skill has been published
// and the next original has been backed up. The actual CLI owns all recovery.
for (const crash of [false, true]) {
  test(crash ? 'resume rollback after abrupt exit' : 'roll back a partial rename failure', t => {
    const root = project(t);
    const dest = join(root, 'skills');
    assert.equal(run(root, '--dir', dest, '--skill', 'lean').status, 0);
    const original = readFileSync(join(dest, 'lean', 'SKILL.md'));
    const manifest = readFileSync(join(dest, '.toolbox.json'));
    const interrupted = runWithHook(root, `
      fs.rename = async (from, to) => {
        if (basename(dirname(from)) === 'next' && basename(from) === 'lean') {
          ${crash ? 'process.exit(83)' : 'throw new Error("simulated rename failure")'}
        }
        await rename(from, to);
      };
    `, '--dir', dest, '--update', '--skill', 'handoff', '--skill', 'lean');
    assert.equal(interrupted.status, crash ? 83 : 1, interrupted.stderr);
    if (crash) {
      assert.ok(existsSync(join(dest, 'handoff')));
      assert.ok(!existsSync(join(dest, 'lean')));
      const recovery = run(root, '--dir', dest, '--recover');
      assert.equal(recovery.status, 0, recovery.stderr);
    } else {
      assert.match(interrupted.stderr, /simulated rename failure/);
    }
    assert.deepEqual(readdirSync(dest).sort(), ['.toolbox.json', 'lean']);
    assert.deepEqual(readFileSync(join(dest, 'lean', 'SKILL.md')), original);
    assert.deepEqual(readFileSync(join(dest, '.toolbox.json')), manifest);
    assert.equal(run(root, '--dir', dest, '--update', '--skill', 'lean').status, 0);
  });
}
