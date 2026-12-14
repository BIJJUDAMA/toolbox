import { createHash, randomUUID } from 'node:crypto';
import { lstat, mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

export const manifestName = '.toolbox.json';
const workName = '.toolbox-install';

async function inspect(path) {
  try {
    const stats = await lstat(path);
    if (stats.isFile() || stats.isDirectory()) return stats;
    throw new Error('Refusing a link or special file at ' + path);
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

// Include relative names and empty directories. A Git checkout and an unpacked
// release can legitimately differ in the line endings of text files.
export async function fingerprint(path) {
  const stats = await inspect(path);
  if (!stats) return null;
  const hash = createHash('sha256');
  if (stats.isDirectory()) {
    hash.update('directory\n');
    for (const name of (await readdir(path)).sort()) {
      const child = await fingerprint(join(path, name));
      if (child === null) throw new Error('Contents changed during inspection of ' + path);
      hash.update(JSON.stringify([name, child]));
    }
  } else {
    const bytes = await readFile(path);
    const text = bytes.toString('utf8');
    hash.update(Buffer.from(text).equals(bytes) ? text.replaceAll('\r\n', '\n') : bytes);
  }
  return hash.digest('hex');
}

async function rollback(destination, work, changes) {
  for (const { name, before, after } of changes.toReversed()) {
    const live = join(destination, name);
    const saved = join(work, 'old', name);
    const staged = join(work, 'next', name);
    if (before !== null && !await inspect(saved)) continue;
    if (!await inspect(staged)) {
      if (await fingerprint(live) !== after) {
        throw new Error('Recovery needs inspection. The installed copy changed at ' + live);
      }
      await rename(live, staged);
    }
    if (before !== null) {
      if (await inspect(live)) throw new Error('Recovery target already exists at ' + live);
      await rename(saved, live);
    }
  }
}

const ownerFile = () => 'pid-' + process.pid + '-' + randomUUID();

async function acquire(work) {
  const pending = work + '-start-' + randomUUID();
  await mkdir(pending);
  try {
    await writeFile(join(pending, ownerFile()), '');
    // Two contenders can both reach rename, but the winner's directory is
    // already nonempty and cannot be replaced by the other process.
    await rename(pending, work);
  } catch (error) {
    await rm(pending, { recursive: true });
    if (!await inspect(work)) throw error;
    throw new Error('Toolbox install in progress. After an interruption run with --recover.');
  }
}

async function finish(work) {
  // Release the lock atomically. A crash during cleanup leaves only a
  // disposable directory, never a half-deleted recovery journal.
  const retired = work + '-done-' + randomUUID();
  await rename(work, retired);
  await rm(retired, { recursive: true });
}

export async function recover(destination, inventory) {
  const work = join(destination, workName);
  if (!await inspect(work)) throw new Error('No interrupted Toolbox install in ' + destination);
  const markers = (await readdir(work)).filter(name => /^pid-\d+-[\da-f-]{36}$/.test(name));
  if (markers.length !== 1) throw new Error('Invalid install owner');
  const owner = Number(markers[0].split('-')[1]);
  if (!Number.isSafeInteger(owner) || owner < 1) throw new Error('Invalid install owner');
  try {
    process.kill(owner, 0);
    throw new Error('A Toolbox install is still running');
  } catch (error) {
    if (error.code !== 'ESRCH') throw error;
  }
  // Claim this specific abandoned run. A competing recovery or new install
  // will have a different marker even if the OS recycles a process ID.
  await rename(join(work, markers[0]), join(work, ownerFile()));
  const journal = join(work, 'changes.json');
  if (await inspect(journal) && !await inspect(join(work, 'committed'))) {
    const changes = JSON.parse(await readFile(journal, 'utf8'));
    if (!Array.isArray(changes) || changes.some(({ name }) => ![...inventory, manifestName].includes(name))) {
      throw new Error('Unexpected entries in the install journal');
    }
    await inspect(join(work, 'old'));
    await inspect(join(work, 'next'));
    await rollback(destination, work, changes);
  }
  await finish(work);
}

// Prepare and verify the entire selection under the same destination lock.
// A saved original is the undo record, even after an interrupted rollback.
export async function transact(destination, prepare) {
  await mkdir(destination, { recursive: true });
  const work = join(destination, workName);
  await acquire(work);

  const next = join(work, 'next');
  const old = join(work, 'old');
  let cleanup = true;
  try {
    await mkdir(next);
    await mkdir(old);
    const changes = await prepare(next);
    for (const change of changes) {
      change.after = await fingerprint(join(next, change.name));
      if (!change.after) throw new Error('Missing staged copy of ' + change.name);
    }
    await writeFile(join(work, 'pending'), JSON.stringify(changes));
    await rename(join(work, 'pending'), join(work, 'changes.json'));
    try {
      for (const { name, before } of changes) {
        const live = join(destination, name);
        if (await fingerprint(live) !== before) throw new Error('Destination changed at ' + live);
        if (before !== null) {
          const saved = join(old, name);
          await rename(live, saved);
          if (await fingerprint(saved) !== before) throw new Error('Destination changed at ' + live);
        }
        await rename(join(next, name), live);
      }
      await writeFile(join(work, 'committed'), '');
    } catch (error) {
      cleanup = false;
      await rollback(destination, work, changes);
      cleanup = true;
      throw error;
    }
  } finally {
    if (cleanup) await finish(work);
    else console.error('Backups retained for --recover in', work);
  }
}
