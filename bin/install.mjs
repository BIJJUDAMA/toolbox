#!/usr/bin/env node
import { cp, readFile, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fingerprint, manifestName, recover, transact } from './transaction.mjs';

const packageRoot = fileURLToPath(new URL('../', import.meta.url));
const pkg = JSON.parse(await readFile(join(packageRoot, 'package.json'), 'utf8'));
const inventory = pkg.files.filter(path => path !== 'bin/').map(path => path.replace(/\/$/, ''));

const legacy = JSON.parse(await readFile(new URL('v1.2.0.json', import.meta.url)));

function includeInInstall(path) {
  const file = basename(path);
  if (file === '.npmignore') return false;
  return basename(dirname(path)) !== 'hig' ||
    !file.endsWith('.md') || file === 'liquid-glass.md';
}

async function plan({ destination, skills, list, update, adopt }) {
  const path = join(destination, manifestName);
  const manifestHash = await fingerprint(path);
  const manifest = manifestHash
    ? JSON.parse(await readFile(path, 'utf8'))
    : { schema: 1, skills: {} };
  if (manifest.schema !== 1 || !manifest.skills || typeof manifest.skills !== 'object' || Array.isArray(manifest.skills)) {
    throw new Error('Invalid Toolbox manifest at ' + path);
  }

  const changes = [];
  for (const name of skills) {
    const before = await fingerprint(join(destination, name));
    const record = manifest.skills[name];
    const known = before === legacy[name];
    if (list) {
      let state = 'available';
      if (before && record) state = record.version + (record.sha256 === before ? '' : ' (modified)');
      else if (before) state = known ? 'unmanaged (matches v1.2.0)' : 'unmanaged';
      else if (record) state = 'missing';
      console.log(name, state);
      continue;
    }
    if (before && !update) throw new Error('Skill destination already exists: ' + join(destination, name));
    if (before && record && before !== record.sha256) throw new Error('Local changes in ' + name);
    if (before && !record && !(adopt && known)) {
      throw new Error(known ? 'Use --update --adopt to manage ' + name : 'Unmanaged skill ' + name);
    }
    changes.push({ name, before });
  }
  return { changes, manifest, manifestHash };
}

async function install(options) {
  const { destination, preview, list, recovery } = options;
  if (recovery) {
    await recover(destination, inventory);
    console.log('Recovered Toolbox installation in', destination);
    return;
  }
  if (list || preview) {
    const { changes } = await plan(options);
    for (const { name, before } of changes) {
      console.log(before ? 'Would update' : 'Would install', name, 'in', destination);
    }
    return;
  }

  const messages = [];
  await transact(destination, async next => {
    const { changes, manifest, manifestHash } = await plan(options);
    for (const { name, before } of changes) {
      const target = join(next, name);
      await cp(join(packageRoot, name), target, { recursive: true, filter: includeInInstall });
      await readFile(join(target, 'SKILL.md'));
      manifest.skills[name] = { version: pkg.version, sha256: await fingerprint(target) };
      messages.push((before ? 'Updated ' : 'Installed ') + name);
    }
    await writeFile(join(next, manifestName), JSON.stringify(manifest, null, 2) + '\n');
    return [...changes, { name: manifestName, before: manifestHash }];
  });
  for (const message of messages) console.log(message);
  console.log('Skills directory:', destination);
}

const usage = 'Usage: bijjudama-agent-skills [--global | --dir PATH] [--skill NAME]... [--list | --dry-run] [--update [--adopt]] [--recover]';

function options(args) {
  let destination;
  let preview = false;
  let list = false;
  let update = false;
  let adopt = false;
  let recovery = false;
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
    } else if (flag === '--update' && !update) {
      update = true;
    } else if (flag === '--adopt' && !adopt) {
      adopt = true;
    } else if (flag === '--recover' && !recovery) {
      recovery = true;
    } else if (flag === '--list' && !preview && !list) {
      list = true;
    } else if (flag === '--dry-run' && !list && !preview) {
      preview = true;
    } else {
      throw new Error(usage);
    }
  }
  if ((adopt && !update) || (list && update) || (recovery && (selected.size || list || preview || update))) {
    throw new Error(usage);
  }
  return {
    adopt,
    update,
    recovery,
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
