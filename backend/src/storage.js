import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createSeedData } from './seedData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

let writeQueue = Promise.resolve();

async function ensureStoreFile() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(STORE_PATH);
  } catch {
    const seed = createSeedData();
    await atomicWrite(seed);
  }
}

async function atomicWrite(data) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmpPath = `${STORE_PATH}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  await fs.rename(tmpPath, STORE_PATH);
}

/**
 * Read the full JSON store, initializing it with seed data if missing.
 */
export async function readStore() {
  await ensureStoreFile();
  const raw = await fs.readFile(STORE_PATH, 'utf8');
  const parsed = JSON.parse(raw);

  // Backfill templates for stores created before template support
  if (!Array.isArray(parsed.templates)) {
    const seed = createSeedData();
    parsed.templates = seed.templates;
    await atomicWrite(parsed);
  }
  return parsed;
}

/**
 * Mutate the store atomically through a serialized queue.
 * The updater receives the parsed store and returns { store, result } or the mutated store.
 */
export function mutateStore(updater) {
  const task = writeQueue.then(async () => {
    const current = await readStore();
    const updated = await updater(current);
    const nextStore = updated && updated.store ? updated.store : updated;
    const result = updated && 'result' in updated ? updated.result : nextStore;
    await atomicWrite(nextStore);
    return result;
  });

  // Keep queue alive even if a single mutation rejects.
  writeQueue = task.catch(() => {});
  return task;
}
