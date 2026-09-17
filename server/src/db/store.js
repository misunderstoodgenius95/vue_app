import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { randomUUID } from 'node:crypto';

export const COLLECTIONS = [
  'users',
  'plans',
  'trainers',
  'members',
  'classes',
  'bookings',
  'checkins',
];

const emptyDatabase = () =>
  Object.fromEntries(COLLECTIONS.map((name) => [name, []]));

/**
 * File backed JSON datastore. Every mutation is written through atomically so
 * an interrupted process cannot leave a half-written database behind.
 *
 * @param {{ file: string, seed?: () => Record<string, unknown[]> }} options
 */
export const createStore = ({ file, seed }) => {
  /** @type {Record<string, any[]>} */
  let data = emptyDatabase();

  const persist = () => {
    mkdirSync(dirname(file), { recursive: true });
    const tmp = `${file}.${process.pid}.tmp`;
    writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
    renameSync(tmp, file);
  };

  const load = () => {
    if (existsSync(file)) {
      try {
        const parsed = JSON.parse(readFileSync(file, 'utf8'));
        data = { ...emptyDatabase(), ...parsed };
        return;
      } catch (error) {
        console.error(`[db] ${file} is not readable JSON, starting from seed data`, error);
      }
    }
    data = { ...emptyDatabase(), ...(seed ? seed() : {}) };
    persist();
  };

  /**
   * @template T
   * @param {string} name
   */
  const collection = (name) => {
    if (!COLLECTIONS.includes(name)) {
      throw new Error(`Unknown collection: ${name}`);
    }

    const rows = () => data[name];

    return {
      all: () => [...rows()],
      where: (predicate) => rows().filter(predicate),
      find: (predicate) => rows().find(predicate) ?? null,
      byId: (id) => rows().find((row) => row.id === id) ?? null,
      count: (predicate) => (predicate ? rows().filter(predicate).length : rows().length),
      insert: (doc) => {
        const now = new Date().toISOString();
        const record = { id: doc.id ?? randomUUID(), ...doc, createdAt: now, updatedAt: now };
        rows().push(record);
        persist();
        return { ...record };
      },
      update: (id, patch) => {
        const index = rows().findIndex((row) => row.id === id);
        if (index === -1) return null;
        const record = {
          ...rows()[index],
          ...patch,
          id,
          updatedAt: new Date().toISOString(),
        };
        rows()[index] = record;
        persist();
        return { ...record };
      },
      remove: (id) => {
        const index = rows().findIndex((row) => row.id === id);
        if (index === -1) return false;
        rows().splice(index, 1);
        persist();
        return true;
      },
      removeWhere: (predicate) => {
        const kept = rows().filter((row) => !predicate(row));
        const removed = rows().length - kept.length;
        data[name] = kept;
        if (removed > 0) persist();
        return removed;
      },
    };
  };

  load();

  return {
    collection,
    reset: (next = {}) => {
      data = { ...emptyDatabase(), ...next };
      persist();
    },
    snapshot: () => structuredClone(data),
  };
};

export default createStore;
