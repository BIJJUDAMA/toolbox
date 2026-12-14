import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkLinks, checkSkill } from '../scripts/validate.mjs';

test('skill identity, folded descriptions and host metadata', () => {
  const valid = '---\nname: tiny\ndescription: >\n  First line\n  second line\ndisable-model-invocation: true\n---\nBody';
  assert.equal(checkSkill('tiny', valid), 'Body');
  assert.throws(() => checkSkill('other', valid), /mismatch/);
  for (const description of ['null', '""', 'x'.repeat(1025), '[oops', 'first\ndescription: second']) {
    assert.throws(() => checkSkill('tiny', '---\nname: tiny\ndescription: ' + description + '\n---\nBody'));
  }
});

test('local reference resolution includes anchors, case, images and nested scripts', () => {
  const files = new Map([
    ['SKILL.md', '[Guide](refs/guide.md#read-next-1)'],
    ['refs/guide.md', '## Read *next*\n## Read next\n[Run](../scripts/check)\n\n![Demo](a%20b.png)'],
    ['refs/a b.png', ''],
    ['scripts/check', ''],
  ]);
  checkLinks(files);
  for (const bad of ['refs/Guide.md', 'refs/guide.md#absent', 'scripts/absent', '../other/SKILL.md']) {
    files.set('SKILL.md', '[Wrong](' + bad + ')');
    assert.throws(() => checkLinks(files), /broken local link/);
  }
});
