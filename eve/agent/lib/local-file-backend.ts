import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { MemoryDocumentConflictError, type MemoryDocumentBackend } from "eve/memory/file";

// A local-file backend for eve's fileMemory(). eve ships backends for Vercel Blob and for
// in-memory use only, and `eve start` outside Vercel refuses to run without an explicit one.
// Mastra's local SQLite storage covers this out of the box, so this is the extra eve code.
// Single process only: the lock below serialises writes within one server, not across servers.

const DIR = process.env.EVE_MEMORY_DIR ?? ".data/memory";

let queue: Promise<unknown> = Promise.resolve();
const locked = <T>(task: () => Promise<T>): Promise<T> => {
  const run = queue.then(task, task);
  queue = run.catch(() => undefined);
  return run;
};

const fileFor = (key: string) => join(DIR, `${encodeURIComponent(key)}.json`);

type Stored = { content: string; version: number };

async function load(key: string): Promise<Stored | null> {
  try {
    return JSON.parse(await readFile(fileFor(key), "utf8")) as Stored;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

export function localFileBackend(): MemoryDocumentBackend {
  return {
    read: ({ key, signal }) => {
      signal.throwIfAborted();
      return locked(async () => {
        const row = await load(key);
        return row ? { content: row.content, version: String(row.version) } : null;
      });
    },
    write: ({ key, content, expectedVersion, signal }) => {
      signal.throwIfAborted();
      return locked(async () => {
        const current = await load(key);
        const currentVersion = current ? String(current.version) : null;
        if (currentVersion !== expectedVersion) throw new MemoryDocumentConflictError(key);
        const next: Stored = { content, version: (current?.version ?? 0) + 1 };
        await mkdir(DIR, { recursive: true });
        const tmp = `${fileFor(key)}.tmp`;
        await writeFile(tmp, JSON.stringify(next), "utf8");
        await rename(tmp, fileFor(key));
        return { content, version: String(next.version) };
      });
    },
  };
}
