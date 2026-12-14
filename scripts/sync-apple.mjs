import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const read = path => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
const source = 'apple-design/references';
const target = 'design-frontend/references/apple';

function sync(file, content) {
  const path = join(target, file);
  if (existsSync(path) && read(path) === content) return;
  if (!process.argv.includes('--write')) throw new Error('Run npm run sync:apple to refresh ' + path);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
}

for (const entry of readdirSync(source, { withFileTypes: true })) {
  if (entry.isFile() && entry.name.endsWith('.md')) sync(entry.name, read(join(source, entry.name)));
}
for (const file of ['hig/.npmignore', 'hig/liquid-glass.md']) sync(file, read(join(source, file)));
const review = read('apple-design/SKILL.md').replace(/^---\n[\s\S]*?\n---\n+/, '');
sync('review.md', review.replaceAll('](references/', ']('));
