import "server-only";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";

// A tiny JSON-file store for submissions, reviews, reports, search logs and
// approved listings. It is the zero-infrastructure default so the product runs
// anywhere `next start` runs. For production, replace these functions with the
// Supabase/PostgreSQL tables in supabase/schema.sql (same shapes).
//
// Note: serverless hosts (Vercel, Netlify functions) have read-only or
// ephemeral disks. There the store falls back to the OS temp directory, which
// does NOT persist between deployments. Use the database for real traffic.

type Collection = "submissions" | "reviews" | "reports" | "searches" | "listings" | "overrides" | "users" | "events";

function resolveDir(): string {
  const preferred = process.env.DATA_DIR || path.join(process.cwd(), ".data");
  try {
    fs.mkdirSync(preferred, { recursive: true });
    fs.accessSync(preferred, fs.constants.W_OK);
    return preferred;
  } catch {
    const fallback = path.join(os.tmpdir(), "bahamas-search-data");
    fs.mkdirSync(fallback, { recursive: true });
    return fallback;
  }
}

let dir: string | null = null;
// Cached rows per collection, keyed by the file's mtime so that every module
// instance (Next may load this file separately for pages and server actions)
// sees writes made by the others.
const cache = new Map<Collection, { mtime: number; rows: unknown[] }>();

function mtimeOf(c: Collection): number {
  try {
    return fs.statSync(file(c)).mtimeMs;
  } catch {
    return 0;
  }
}

// High-volume logs are append-only JSON Lines; everything else is a JSON array.
const APPEND_ONLY = new Set<Collection>(["searches", "events"]);
// Only these collections change what search returns.
const AFFECTS_INDEX = new Set<Collection>(["listings", "overrides", "reviews"]);

function file(c: Collection) {
  dir ??= resolveDir();
  return path.join(dir, APPEND_ONLY.has(c) ? `${c}.jsonl` : `${c}.json`);
}

// For append-only logs, remember how many bytes were parsed and read only the tail.
const offsets = new Map<Collection, number>();

function readAppendOnly<T>(c: Collection): T[] {
  const hit = cache.get(c);
  const rows = (hit?.rows ?? []) as T[];
  let size = 0;
  try {
    size = fs.statSync(file(c)).size;
  } catch {
    return rows;
  }
  const from = offsets.get(c) ?? 0;
  if (size < from) {
    offsets.set(c, 0);
    cache.delete(c);
    return readAppendOnly<T>(c);
  }
  if (size > from) {
    const fd = fs.openSync(file(c), "r");
    const buf = Buffer.alloc(size - from);
    fs.readSync(fd, buf, 0, buf.length, from);
    fs.closeSync(fd);
    const text = buf.toString("utf8");
    const end = text.lastIndexOf("\n") + 1; // only complete lines
    for (const line of text.slice(0, end).split("\n")) {
      if (!line) continue;
      try {
        rows.push(JSON.parse(line) as T);
      } catch {
        /* skip a corrupt line */
      }
    }
    offsets.set(c, from + Buffer.byteLength(text.slice(0, end)));
    if (rows.length > 50000) rows.splice(0, rows.length - 50000);
  }
  cache.set(c, { mtime: 0, rows });
  return rows;
}

export function read<T>(c: Collection): T[] {
  if (APPEND_ONLY.has(c)) return readAppendOnly<T>(c);
  const mtime = mtimeOf(c);
  const hit = cache.get(c);
  if (hit && hit.mtime === mtime) return hit.rows as T[];
  let rows: T[] = [];
  try {
    const raw = fs.readFileSync(file(c), "utf8");
    rows = APPEND_ONLY.has(c)
      ? raw
          .split("\n")
          .filter(Boolean)
          .flatMap((line) => {
            try {
              return [JSON.parse(line) as T];
            } catch {
              return [];
            }
          })
      : (JSON.parse(raw) as T[]);
  } catch {
    rows = [];
  }
  cache.set(c, { mtime, rows });
  return rows;
}

function write<T>(c: Collection, rows: T[]) {
  const f = file(c);
  const tmp = `${f}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(rows, null, 2));
  fs.renameSync(tmp, f);
  cache.set(c, { mtime: mtimeOf(c), rows });
}

export function insert<T extends object>(c: Collection, row: T & { id?: string }): T & { id: string } {
  const rows = read<T & { id: string }>(c);
  const withId = { ...row, id: row.id ?? crypto.randomUUID() } as T & { id: string };
  if (APPEND_ONLY.has(c)) {
    fs.appendFileSync(file(c), JSON.stringify(withId) + "\n");
    readAppendOnly(c); // picks up this row (and any written by other instances)
    return withId;
  }
  rows.push(withId);
  write(c, rows);
  return withId;
}

export function update<T extends { id: string } = { id: string } & Record<string, unknown>>(c: Collection, id: string, patch: Partial<T> | Record<string, unknown>): T | null {
  const rows = read<T>(c);
  const i = rows.findIndex((r) => r.id === id);
  if (i < 0) return null;
  rows[i] = { ...rows[i], ...(patch as Partial<T>) };
  write(c, rows);
  return rows[i];
}

export function remove(c: Collection, id: string) {
  const rows = read<{ id: string }>(c);
  write(
    c,
    rows.filter((r) => r.id !== id),
  );
}

/** Changes whenever a collection that affects search changes; the index rebuilds on change. */
export function storeVersion(): string {
  return [...AFFECTS_INDEX].map((c) => `${c}:${mtimeOf(c)}`).join("|");
}
