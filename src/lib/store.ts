import "server-only";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";

// Storage for submissions, reviews, reports, approved listings, owners, search
// logs and click events. Two backends behind one small API:
//  - Supabase (production): set SUPABASE_URL and SUPABASE_SECRET_KEY.
//  - JSON files in DATA_DIR (default ./.data): zero-setup local development.
//    On serverless hosts files fall back to the temp dir and do NOT persist.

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

function fileRead<T>(c: Collection): T[] {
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

function fileInsert<T extends object>(c: Collection, row: T & { id?: string }): T & { id: string } {
  const rows = fileRead<T & { id: string }>(c);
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

function fileUpdate<T extends { id: string }>(c: Collection, id: string, patch: Partial<T> | Record<string, unknown>): T | null {
  const rows = fileRead<T>(c);
  const i = rows.findIndex((r) => r.id === id);
  if (i < 0) return null;
  rows[i] = { ...rows[i], ...(patch as Partial<T>) };
  write(c, rows);
  return rows[i];
}

function fileRemove(c: Collection, id: string) {
  const rows = fileRead<{ id: string }>(c);
  write(
    c,
    rows.filter((r) => r.id !== id),
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Supabase backend. Enabled when SUPABASE_URL and SUPABASE_SECRET_KEY are set.
// Rows live in public.app_records (collection, id, data jsonb), a server-only
// table with RLS on and no public grants. Reads come from an in-memory copy
// that `loadStore()` refreshes at the start of each request; writes update the
// copy immediately and are sent to Supabase, and `flushStore()` waits for them.
// ─────────────────────────────────────────────────────────────────────────────

const SB_URL = process.env.SUPABASE_URL?.replace(/\/$/, "");
const SB_KEY = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
export const usingSupabase = Boolean(SB_URL && SB_KEY);

const remote = new Map<Collection, { at: number; rows: unknown[] }>();
const pending = new Set<Promise<void>>();
let remoteVersion = 0;

// Core collections are small and needed on most pages; logs are loaded on demand.
const CORE: Collection[] = ["listings", "overrides", "reviews", "users", "submissions", "reports"];
const LOG_WINDOW_DAYS = 30;

async function sb(pathAndQuery: string, init: RequestInit = {}): Promise<Response> {
  const res = await fetch(`${SB_URL}/rest/v1/${pathAndQuery}`, {
    ...init,
    cache: "no-store",
    headers: { apikey: SB_KEY!, Authorization: `Bearer ${SB_KEY}`, "Content-Type": "application/json", ...(init.headers ?? {}) },
  });
  if (!res.ok) throw new Error(`Supabase ${init.method ?? "GET"} ${pathAndQuery.split("?")[0]} failed: ${res.status} ${await res.text()}`);
  return res;
}

/** Fetch several collections in one paged query. Logs are limited to the last 30 days. */
async function fetchCollections(cols: Collection[]): Promise<Map<Collection, unknown[]>> {
  const out = new Map<Collection, unknown[]>(cols.map((c) => [c, []]));
  const logs = cols.every((c) => APPEND_ONLY.has(c));
  const since = logs ? `&created_at=gte.${new Date(Date.now() - LOG_WINDOW_DAYS * 86400_000).toISOString()}` : "";
  const page = 1000;
  for (let from = 0; from < 100000; from += page) {
    const res = await sb(`app_records?select=collection,data&collection=in.(${cols.join(",")})${since}&order=created_at.asc,id.asc`, { headers: { Range: `${from}-${from + page - 1}` } });
    const batch = (await res.json()) as { collection: Collection; data: unknown }[];
    for (const r of batch) out.get(r.collection)?.push(r.data);
    if (batch.length < page) break;
  }
  return out;
}

/**
 * Make sure the given collections are in memory and fresh. Call at the start of
 * every page, route handler and server action that reads data. Serverless
 * instances don't share memory, so data that changes what people see is
 * fetched on every request (maxAgeMs 0); only the logs are cached briefly.
 * A no-op with the file backend.
 */
export async function loadStore(collections: Collection[] = CORE, maxAgeMs = 0): Promise<void> {
  if (!usingSupabase) return;
  await flushStore();
  const now = Date.now();
  const stale = collections.filter((c) => {
    const hit = remote.get(c);
    return !hit || now - hit.at >= maxAgeMs || hit.at === 0;
  });
  if (!stale.length) return;
  const fresh = await fetchCollections(stale);
  for (const [c, rows] of fresh) {
    const before = remote.get(c);
    if (AFFECTS_INDEX.has(c) && (!before || JSON.stringify(before.rows) !== JSON.stringify(rows))) remoteVersion++;
    remote.set(c, { at: Date.now(), rows });
  }
}

/** Load core data fresh, plus the search and click logs (cached for 30 s). */
export async function loadStoreWithLogs(): Promise<void> {
  await Promise.all([loadStore(CORE, 0), loadStore(["searches", "events"], 30000)]);
}

/** Wait for writes to reach Supabase. Call before a server action or route returns. */
export async function flushStore(): Promise<void> {
  while (pending.size) await Promise.allSettled([...pending]);
}

function queue(p: Promise<unknown>) {
  const t: Promise<void> = p
    .then(() => undefined)
    .catch((e) => console.error("[store]", e))
    .finally(() => pending.delete(t));
  pending.add(t);
}

function remoteRows<T>(c: Collection): T[] {
  let hit = remote.get(c);
  if (!hit) {
    hit = { at: 0, rows: [] };
    remote.set(c, hit);
  }
  return hit.rows as T[];
}

function upsertRemote(c: Collection, row: { id: string }) {
  queue(sb("app_records?on_conflict=collection,id", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify({ collection: c, id: row.id, data: row, updated_at: new Date().toISOString() }) }));
}

// ── Public API (same for both backends) ─────────────────────────────────────

export function read<T>(c: Collection): T[] {
  return usingSupabase ? remoteRows<T>(c) : fileRead<T>(c);
}

export function insert<T extends object>(c: Collection, row: T & { id?: string }): T & { id: string } {
  if (!usingSupabase) return fileInsert(c, row);
  const withId = { ...row, id: row.id ?? crypto.randomUUID() } as T & { id: string };
  remoteRows<T & { id: string }>(c).push(withId);
  if (AFFECTS_INDEX.has(c)) remoteVersion++;
  upsertRemote(c, withId);
  return withId;
}

export function update<T extends { id: string } = { id: string } & Record<string, unknown>>(c: Collection, id: string, patch: Partial<T> | Record<string, unknown>): T | null {
  if (!usingSupabase) return fileUpdate<T>(c, id, patch);
  const rows = remoteRows<T>(c);
  const i = rows.findIndex((r) => r.id === id);
  if (i < 0) return null;
  rows[i] = { ...rows[i], ...(patch as Partial<T>) };
  if (AFFECTS_INDEX.has(c)) remoteVersion++;
  upsertRemote(c, rows[i]);
  return rows[i];
}

export function remove(c: Collection, id: string) {
  if (!usingSupabase) return fileRemove(c, id);
  const rows = remoteRows<{ id: string }>(c);
  const i = rows.findIndex((r) => r.id === id);
  if (i >= 0) rows.splice(i, 1);
  if (AFFECTS_INDEX.has(c)) remoteVersion++;
  queue(sb(`app_records?collection=eq.${c}&id=eq.${encodeURIComponent(id)}`, { method: "DELETE" }));
}

/** Changes whenever a collection that affects search changes; the index rebuilds on change. */
export function storeVersion(): string {
  if (usingSupabase) return `sb:${remoteVersion}`;
  return [...AFFECTS_INDEX].map((c) => `${c}:${mtimeOf(c)}`).join("|");
}
