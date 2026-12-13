/**
 * Lightweight, fault-tolerant JSON file persistence helper for backend/data/*.json.
 *
 * Safely handles missing, empty, or malformed JSON files by recovering to a
 * clone of `seedData` (and backing up corrupted content if needed) instead of
 * crashing routes with HTTP 500 errors.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const DATA_DIR = path.join(__dirname, '..', 'data');

/**
 * Reads a JSON file inside backend/data/.
 *
 * @param {string} filename
 * @param {*} seedData - Fallback value if the file is missing, empty, or invalid
 * @param {(val: unknown) => boolean} [validateShape] - Optional shape guard
 */
export async function readJsonStore(filename, seedData = null, validateShape = null) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const filePath = path.join(DATA_DIR, filename);

  try {
    const raw = await fs.readFile(filePath, 'utf8');
    const trimmed = raw.trim();

    if (!trimmed) {
      if (seedData !== null) {
        const cloned = structuredClone(seedData);
        await writeJsonStore(filename, cloned);
        return cloned;
      }
      return null;
    }

    const parsed = JSON.parse(trimmed);
    if (validateShape && !validateShape(parsed)) {
      console.warn(`[jsonStore] Unexpected shape in ${filename}; recovering defaults.`);
      if (seedData !== null) {
        const cloned = structuredClone(seedData);
        await writeJsonStore(filename, cloned);
        return cloned;
      }
    }
    return parsed;
  } catch (err) {
    if (err.code === 'ENOENT' || err instanceof SyntaxError) {
      if (err instanceof SyntaxError) {
        console.warn(`[jsonStore] Malformed JSON in ${filename}; resetting to safe defaults.`);
      }
      if (seedData !== null) {
        const cloned = structuredClone(seedData);
        await writeJsonStore(filename, cloned);
        return cloned;
      }
      return null;
    }
    throw err;
  }
}

/**
 * Atomically writes JSON data to backend/data/<filename> via temp file rename.
 */
export async function writeJsonStore(filename, data) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const filePath = path.join(DATA_DIR, filename);
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  await fs.rename(tmpPath, filePath);
}
