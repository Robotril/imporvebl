import "server-only";
import { read } from "./store";
import type { SearchLogRow } from "./search/service";
import { categoryById } from "./data/categories";
import { islandById, islands } from "./data/islands";
import { allListings } from "./repository";

interface EventRow {
  id: string;
  listingId: string;
  kind: "call" | "website" | "directions" | "view";
  at: string;
}

const dayKey = (iso: string) => iso.slice(0, 10);

export function listingStats(listingId: string, days = 30) {
  const since = Date.now() - days * 86400_000;
  const searches = read<SearchLogRow>("searches").filter((s) => Date.parse(s.at) >= since);
  const events = read<EventRow>("events").filter((e) => e.listingId === listingId && Date.parse(e.at) >= since);
  const daily = new Map<string, number>();
  for (let i = days - 1; i >= 0; i--) daily.set(dayKey(new Date(Date.now() - i * 86400_000).toISOString()), 0);
  let impressions = 0;
  let sponsoredImpressions = 0;
  const queries = new Map<string, number>();
  for (const s of searches) {
    const organic = s.ids?.includes(listingId);
    const paid = s.sponsoredIds?.includes(listingId);
    if (organic || paid) {
      impressions++;
      if (paid) sponsoredImpressions++;
      daily.set(dayKey(s.at), (daily.get(dayKey(s.at)) ?? 0) + 1);
      queries.set(s.q, (queries.get(s.q) ?? 0) + 1);
    }
  }
  const count = (k: EventRow["kind"]) => events.filter((e) => e.kind === k).length;
  const views = count("view");
  const actions = count("call") + count("website") + count("directions");
  return {
    impressions,
    sponsoredImpressions,
    views,
    calls: count("call"),
    website: count("website"),
    directions: count("directions"),
    ctr: impressions ? views / impressions : 0,
    actionRate: views ? actions / views : 0,
    daily: [...daily.entries()].map(([d, n]) => ({ d, n })),
    topQueries: [...queries.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8),
  };
}

export function searchAnalytics(days = 30) {
  const since = Date.now() - days * 86400_000;
  const rows = read<SearchLogRow>("searches").filter((s) => Date.parse(s.at) >= since);
  const weak = rows.filter((r) => r.total < 3);
  const zero = rows.filter((r) => r.total === 0);
  const group = (list: SearchLogRow[]) => {
    const m = new Map<string, { q: string; n: number; island?: string; layer: string; total: number }>();
    for (const r of list) {
      const k = `${r.normalized}|${r.island ?? ""}`;
      const e = m.get(k) ?? { q: r.q, n: 0, island: r.island, layer: r.layer, total: r.total };
      e.n++;
      m.set(k, e);
    }
    return [...m.values()].sort((a, b) => b.n - a.n);
  };
  // Coverage gaps: category × island pairs people searched for that returned nothing on that island.
  const gaps = new Map<string, { category: string; island: string; n: number }>();
  for (const r of rows) {
    if (r.total > 0 || !r.island) continue;
    for (const c of r.categories.slice(0, 1)) {
      const k = `${c}|${r.island}`;
      const g = gaps.get(k) ?? { category: categoryById.get(c)?.plural ?? c, island: islandById.get(r.island)?.name ?? r.island, n: 0 };
      g.n++;
      gaps.set(k, g);
    }
  }
  const layers = new Map<string, number>();
  for (const r of rows) layers.set(r.layer, (layers.get(r.layer) ?? 0) + 1);
  return {
    total: rows.length,
    zeroRate: rows.length ? zero.length / rows.length : 0,
    weakRate: rows.length ? weak.length / rows.length : 0,
    top: group(rows).slice(0, 15),
    zero: group(zero).slice(0, 20),
    weak: group(weak.filter((r) => r.total > 0)).slice(0, 15),
    gaps: [...gaps.values()].sort((a, b) => b.n - a.n).slice(0, 15),
    layers: [...layers.entries()].sort((a, b) => b[1] - a[1]),
  };
}

/** Static coverage matrix: listings per category group per island. Shows thin spots before anyone searches. */
export function coverageMatrix() {
  const groups = ["food", "stay", "activities", "transport", "health", "home", "auto", "shopping"] as const;
  const m = new Map<string, number>();
  for (const l of allListings()) {
    const g = categoryById.get(l.categoryId)?.group;
    for (const loc of l.locations) m.set(`${loc.islandId}|${g}`, (m.get(`${loc.islandId}|${g}`) ?? 0) + 1);
  }
  return { groups, rows: islands.map((i) => ({ id: i.id, name: i.short, cells: groups.map((g) => m.get(`${i.id}|${g}`) ?? 0) })) };
}

export function staleListings(months = 12) {
  const cutoff = Date.now() - months * 30 * 86400_000;
  return allListings().filter((l) => Date.parse(l.updatedAt) < cutoff);
}
