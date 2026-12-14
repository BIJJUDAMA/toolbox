#!/usr/bin/env node
import { cp, lstat, mkdir, mkdtemp, readFile, rename, rm } from 'node:fs/promises';
import { homedir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = fileURLToPath(new URL('../', import.meta.url));
const pkg = JSON.parse(await readFile(join(packageRoot, 'package.json'), 'utf8'));
const inventory = pkg.files.filter(path => path !== 'bin/').map(path => path.replace(/\/$/, ''));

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

async function install({ destination, skills, preview, list }) {
  if (list) {
    for (const name of skills) {
      console.log(name, await exists(join(destination, name)) ? 'present' : 'available');
    }
    return;
  }
  for (const skill of skills) {
    if (await exists(join(destination, skill))) {
      throw new Error(`Skill destination already exists: ${join(destination, skill)}`);
    }
  }

  if (preview) {
    for (const name of skills) console.log('Would install', name, 'into', destination);
    return;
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

const usage = 'Usage: bijjudama-agent-skills [--global | --dir PATH] [--skill NAME]... [--list | --dry-run]';

function options(args) {
  let destination;
  let preview = false;
  let list = false;
  const selected = new Set();
  for (let index = 0; index < args.length; index++) {
    const flag = args[index];
    if (flag === '--global' && !destination) {
      destination = join(homedir(), '.agents', 'skills');
    } else if (flag === '--dir' && !destination) {
      const path = args[++index];
      if (!path || path.startsWith('--')) throw new Error(usage);
      destination = resolve(path);
    } else if (flag === '--skill') {
      const name = args[++index];
      if (!inventory.includes(name)) throw new Error('Unknown skill. Choose from ' + inventory.join(', '));
      selected.add(name);
    } else if (flag === '--list' && !preview && !list) {
      list = true;
    } else if (flag === '--dry-run' && !list && !preview) {
      preview = true;
    } else {
      throw new Error(usage);
    }
  }
  return {
    destination: destination ?? resolve('.agents/skills'),
    skills: selected.size ? [...selected] : inventory,
    list,
    preview,
  };
}

const args = process.argv.slice(2);
if (args.length === 1 && ['--help', '-h'].includes(args[0])) {
  console.log(`${usage}\nDefaults to .agents/skills in the current project. --global uses ~/.agents/skills.`);
} else {
  try {
    await install(options(args));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
