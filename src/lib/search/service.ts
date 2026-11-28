import "server-only";
import { allListings } from "../repository";
import { after } from "next/server";
import { flushStore, insert, read, storeVersion } from "../store";
import { search, type SearchOptions, type SearchResponse } from "./engine";
import { suggest, POPULAR } from "./suggest";
import { normalize } from "./text";
import type { Audience } from "../types";

export interface SearchLogRow {
  id: string;
  q: string;
  normalized: string;
  corrected?: string;
  island?: string;
  category?: string;
  categories: string[];
  layer: SearchResponse["layer"];
  total: number;
  audience?: Audience;
  ids?: string[]; // listings shown (organic + sponsored), for impression analytics
  sponsoredIds?: string[];
  at: string;
}

export function runSearch(q: string, opts: SearchOptions & { log?: boolean } = {}): SearchResponse {
  const listings = allListings();
  const res = search(listings, `${storeVersion()}:${listings.length}`, q, opts);
  if (opts.log !== false && (q.trim() || opts.category)) {
    try {
      insert<Omit<SearchLogRow, "id"> & { id?: string }>("searches", {
        q: q.trim().slice(0, 200),
        normalized: normalize(q),
        corrected: res.corrected,
        island: res.understanding.island?.id,
        category: opts.category,
        categories: res.understanding.categories.map((c) => c.id),
        layer: res.layer,
        total: res.total,
        audience: opts.audience,
        ids: [...res.results.map((r) => r.listing.id), ...res.related.flatMap((g) => g.items.map((i) => i.listing.id))].slice(0, 30),
        sponsoredIds: res.sponsored.map((s) => s.listing.id),
        at: new Date().toISOString(),
      });
      // With Supabase the write is sent in the background; make sure it lands.
      after(() => flushStore());
    } catch {
      // Logging must never break search (or runs outside a request, e.g. in tests).
    }
  }
  return res;
}

export function runSuggest(q: string, opts: { island?: string; audience?: Audience }) {
  return suggest(allListings(), q, { ...opts, popular: popularSearches(opts.audience) });
}

/** Most frequent successful searches over the last 30 days, falling back to curated lists. */
export function popularSearches(audience: Audience = "visitor", limit = 8): string[] {
  const since = Date.now() - 30 * 86400_000;
  const counts = new Map<string, { q: string; n: number }>();
  for (const r of read<SearchLogRow>("searches")) {
    if (r.total < 3 || Date.parse(r.at) < since) continue;
    if (audience && r.audience && r.audience !== audience) continue;
    const k = r.normalized;
    if (k.length < 3) continue;
    const c = counts.get(k) ?? { q: r.q, n: 0 };
    c.n++;
    counts.set(k, c);
  }
  const logged = [...counts.values()].filter((c) => c.n >= 3).sort((a, b) => b.n - a.n).map((c) => c.q);
  const merged = [...logged, ...POPULAR[audience]];
  const seen = new Set<string>();
  return merged.filter((q) => (seen.has(normalize(q)) ? false : (seen.add(normalize(q)), true))).slice(0, limit);
}
