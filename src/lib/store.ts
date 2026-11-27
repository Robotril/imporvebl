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
const cache = new Map<Collection, unknown[]>();
let version = 0;

// High-volume logs are append-only JSON Lines; everything else is a JSON array.
const APPEND_ONLY = new Set<Collection>(["searches", "events"]);
// Only these collections change what search returns.
const AFFECTS_INDEX = new Set<Collection>(["listings", "overrides", "reviews"]);

function file(c: Collection) {
  dir ??= resolveDir();
  return path.join(dir, APPEND_ONLY.has(c) ? `${c}.jsonl` : `${c}.json`);
}

export function read<T>(c: Collection): T[] {
  if (cache.has(c)) return cache.get(c) as T[];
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
  cache.set(c, rows);
  return rows;
}

function write<T>(c: Collection, rows: T[]) {
  cache.set(c, rows);
  if (AFFECTS_INDEX.has(c)) version += 1;
  const f = file(c);
  const tmp = `${f}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(rows, null, 2));
  fs.renameSync(tmp, f);
}

export function insert<T extends object>(c: Collection, row: T & { id?: string }): T & { id: string } {
  const rows = read<T & { id: string }>(c);
  const withId = { ...row, id: row.id ?? crypto.randomUUID() } as T & { id: string };
  if (APPEND_ONLY.has(c)) {
    rows.push(withId);
    if (rows.length > 50000) rows.splice(0, rows.length - 50000);
    fs.appendFileSync(file(c), JSON.stringify(withId) + "\n");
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

/** Increments whenever any collection changes; the search index rebuilds on change. */
export function storeVersion() {
  return version;
}
