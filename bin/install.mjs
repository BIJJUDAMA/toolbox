#!/usr/bin/env node
import { cp, lstat, mkdir, mkdtemp, rename, rm } from 'node:fs/promises';
import { homedir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = fileURLToPath(new URL('../', import.meta.url));
const skills = [
  'design-frontend',
  'design-backend',
  'development-workflow',
  'apple-design',
  'security-audit',
  'lean',
  'handoff',
  'antigravity-method',
  'pr-review',
];

async function exists(path) {
  try {
    await lstat(path);
    return true;
  } catch (error) {
    if (error.code === 'ENOENT') return false;
    throw error;
  }
}

function includeInInstall(path) {
  const file = basename(path);
  if (file === '.npmignore') return false;
  return basename(dirname(path)) !== 'hig' ||
    !file.endsWith('.md') || file === 'liquid-glass.md';
}

async function install(destination) {
  for (const skill of skills) {
    if (await exists(join(destination, skill))) {
      throw new Error(`Skill destination already exists: ${join(destination, skill)}`);
    }
  }

  await mkdir(destination, { recursive: true });
  const staging = await mkdtemp(join(destination, '.agent-skills-'));
  try {
    for (const skill of skills) {
      const folder = join(staging, skill);
      await cp(join(packageRoot, skill), folder, { recursive: true, filter: includeInInstall });
    }

    for (const skill of skills) {
      await rename(join(staging, skill), join(destination, skill));
      console.log(`Installed ${skill}`);
    }
    console.log(`Skills directory: ${destination}`);
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
}

const usage = 'Usage: bijjudama-agent-skills [--global | --dir PATH]';

function destinationFor(args) {
  if (args.length === 0) return resolve('.agents/skills');
  if (args.length === 1 && args[0] === '--global') {
    return join(homedir(), '.agents', 'skills');
  }
  if (args.length === 2 && args[0] === '--dir' && args[1] && !args[1].startsWith('--')) {
    return resolve(args[1]);
  }
  throw new Error(usage);
}

const args = process.argv.slice(2);
if (args.length === 1 && ['--help', '-h'].includes(args[0])) {
  console.log(`${usage}\nDefaults to .agents/skills in the current project. --global uses ~/.agents/skills.`);
} else {
  try {
    await install(destinationFor(args));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
