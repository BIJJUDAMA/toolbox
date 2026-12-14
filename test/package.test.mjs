import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { validateBundle } from '../scripts/validate.mjs';

test('pack and install the actual distribution', { skip: !process.env.npm_execpath }, t => {
  const root = mkdtempSync(join(tmpdir(), 'Toolbox package '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  execFileSync(process.execPath, [process.env.npm_execpath, 'pack', '--ignore-scripts',
    '--silent', '--pack-destination', root]);
  const [tarball] = readdirSync(root);
  execFileSync('tar', ['-xf', tarball], { cwd: root });
  const pkg = JSON.parse(readFileSync(join(root, 'package/package.json')));
  execFileSync(process.execPath, [join(root, 'package', pkg.bin[pkg.name]), '--dir', 'installed'], { cwd: root });
  for (const folder of pkg.files.filter(entry => entry !== 'bin/')) {
    const name = folder.slice(0, -1);
    const installed = join(root, 'installed', folder);
    assert.deepEqual(validateBundle(installed, name), validateBundle(folder, name));
    if (['design-frontend', 'apple-design'].includes(name)) {
      const hig = name === 'apple-design' ? 'references/hig' : 'references/apple/hig';
      assert.deepEqual(readdirSync(join(root, 'package', folder, hig)), ['liquid-glass.md']);
    }
  }
});
