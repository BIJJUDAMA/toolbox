import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import GithubSlugger from 'github-slugger';
import { marked } from 'marked';
import { parse } from 'yaml';

const read = path => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');

export function checkSkill(name, source) {
  const match = source.match(/^---\n([\s\S]*?)\n---\n([\s\S]+)$/);
  if (!match || !match[2].trim()) throw new Error('Expected YAML frontmatter and instructions');
  const fields = parse(match[1]);
  if (fields?.name !== name || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name) || name.length > 64) {
    throw new Error('Invalid skill name or directory mismatch');
  }
  const description = fields.description;
  if (typeof description !== 'string' || !description.trim() || description.length > 1024) {
    throw new Error('Expected a description of 1–1024 characters');
  }
  if (fields.compatibility !== undefined &&
    (typeof fields.compatibility !== 'string' || fields.compatibility.length > 500)) {
    throw new Error('Invalid compatibility field');
  }
  return match[2];
}

function headingText(tokens) {
  return tokens.map(token => token.tokens ? headingText(token.tokens) : token.text ?? '').join('');
}

// Resolve from the shipped file list, including case on Windows. A reference
// outside the skill would break when the user installs it on its own.
export function checkLinks(files) {
  const headings = new Map();
  const links = [];
  for (const [path, source] of files) {
    if (!path.endsWith('.md')) continue;
    const slugger = new GithubSlugger();
    const anchors = new Set();
    headings.set(path, anchors);
    marked.walkTokens(marked.lexer(source), token => {
      if (token.type === 'heading') anchors.add(slugger.slug(headingText(token.tokens)));
      if (token.type === 'link' || token.type === 'image') links.push([path, token.href]);
    });
  }
  for (const [from, href] of links) {
    if (/^(https?:|mailto:)/i.test(href)) continue;
    const [rawPath, anchor] = href.split('#');
    const path = decodeURIComponent(rawPath.split('?')[0]);
    const target = path ? posix.join(posix.dirname(from), path) : from;
    if (path.startsWith('/') || !files.has(target) ||
        (anchor && !headings.get(target)?.has(decodeURIComponent(anchor)))) {
      throw new Error(from + ' has a broken local link to ' + href);
    }
  }
  return links.map(([, href]) => href);
}

export function validateBundle(directory, name) {
  const files = new Map();
  function collect(folder) {
    for (const entry of readdirSync(join(directory, folder), { withFileTypes: true })) {
      if (entry.name === '.npmignore') continue;
      if (posix.basename(folder) === 'hig' && entry.name.endsWith('.md') && entry.name !== 'liquid-glass.md') continue;
      const path = posix.join(folder, entry.name);
      if (entry.isDirectory()) collect(path);
      else if (entry.isFile()) files.set(path, path.endsWith('.md') ? read(join(directory, path)) : '');
      else throw new Error('Unexpected link or special file ' + path);
    }
  }
  collect('');
  files.set('SKILL.md', checkSkill(name, files.get('SKILL.md') ?? ''));
  checkLinks(files);
  return files;
}

function validateRepository() {
  const pkg = JSON.parse(read('package.json'));
  const inventory = pkg.files.filter(entry => entry !== 'bin/').sort();
  const discovered = readdirSync('.', { withFileTypes: true })
    .filter(entry => entry.isDirectory() && existsSync(join(entry.name, 'SKILL.md')))
    .map(entry => entry.name + '/').sort();
  if (!inventory.length || JSON.stringify(inventory) !== JSON.stringify(discovered)) {
    throw new Error('Skill inventory mismatch. package.json lists ' + inventory + ', found ' + discovered);
  }
  const readme = read('README.md');
  const licensed = new Set(['apple-design', 'design-frontend', 'development-workflow', 'lean', 'security-audit']);
  for (const folder of inventory) {
    const name = folder.slice(0, -1);
    try {
      const files = validateBundle(folder, name);
      if (!readme.includes('](' + folder + 'SKILL.md)')) throw new Error('Missing README entry');
      if (licensed.has(name) && !['LICENSE', 'LICENSE.md'].some(file =>
        files.has(file) && read(join(folder, file)).includes('Copyright'))) {
        throw new Error('Missing license notice');
      }
    } catch (error) {
      throw new Error(name + ' / ' + error.message);
    }
  }
  console.log('Validated ' + inventory.length + ' standalone skills and their local links.');
}

if (fileURLToPath(import.meta.url) === process.argv[1]) validateRepository();
