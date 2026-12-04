// The Potcake engine.
//
//   Layer 1  exact      names, categories, services, places, descriptions (BM25 over fields)
//   Layer 2  fuzzy      spelling correction against the lexicon and the index vocabulary
//   Layer 3  semantic   phrase intents ("somewhere to eat") and concept matching
//   Layer 4  related    related categories in the same place, then the same need on nearby islands
//   Layer 5  info       guides, public services and events when there are no business results
//   Layer 6  suggest    autocomplete and related searches (suggest.ts)
//
// Paid tiers NEVER change organic scores. Sponsored results are selected from
// the organic candidate set and shown in a separate, labelled slot.

import type { Audience, EventItem, Guide, Listing } from "../types";
import { categories, categoryById } from "../data/categories";
import { islandById, islands } from "../data/islands";
import { events as allEvents, guides as allGuides } from "../data/guides";
import { jaccard, normalize, stem, tokens, trigrams } from "./text";
import { addVocabulary, ATTRIBUTE_LABELS, type AttributeKey, understand, type Understanding } from "./understand";
import { isLateNight, openState, type OpenState } from "./hours";
import { haversineKm } from "./geo";

export type SearchLayer = "exact" | "fuzzy" | "semantic" | "related" | "info" | "none";
export type SortKey = "relevance" | "rating" | "distance" | "name";

export interface SearchFilters {
  island?: string;
  category?: string;
  priceMax?: number;
  minRating?: number;
  openNow?: boolean;
  amenities?: string[];
  kind?: Listing["kind"];
  verifiedOnly?: boolean;
  sort?: SortKey;
}

export interface SearchOptions extends SearchFilters {
  audience?: Audience;
  user?: { lat: number; lng: number };
  page?: number;
  pageSize?: number;
  now?: Date;
  /** Search the words exactly as typed ("Search instead for …"). */
  noCorrect?: boolean;
}

export interface ResultItem {
  listing: Listing;
  score: number;
  distanceKm?: number;
  open: OpenState;
  why: string[];
}

export interface RelatedGroup {
  title: string;
  reason: string;
  q: string;
  island?: string;
  items: ResultItem[];
}

export interface SearchResponse {
  query: string;
  corrected?: string;
  understanding: {
    categories: { id: string; name: string; source: string }[];
    island?: { id: string; name: string };
    settlement?: string;
    attributes: { key: AttributeKey; label: string }[];
  };
  layer: SearchLayer;
  total: number;
  page: number;
  pageSize: number;
  results: ResultItem[];
  sponsored: ResultItem[];
  related: RelatedGroup[];
  guides: Guide[];
  events: EventItem[];
  notices: string[];
  suggestions: { label: string; q: string; island?: string }[];
  facets: { islands: { id: string; name: string; count: number }[]; categories: { id: string; name: string; count: number }[]; amenities: string[] };
  tookMs: number;
}

// ── Index ─────────────────────────────────────────────────────────────────
type Field = "name" | "category" | "services" | "tags" | "place" | "description";
const FIELD_WEIGHT: Record<Field, number> = { name: 3.2, category: 2.2, services: 2, tags: 1.6, place: 1.2, description: 1 };
const K1 = 1.2;
const B = 0.6;

interface Doc {
  l: Listing;
  fields: Record<Field, string[]>;
  len: Record<Field, number>;
  islandIds: Set<string>;
  catIds: Set<string>;
  lateNight: boolean;
}

interface Index {
  docs: Doc[];
  df: Map<string, number>;
  avgLen: Record<Field, number>;
  n: number;
}

function docFields(l: Listing): Record<Field, string[]> {
  const cat = categoryById.get(l.categoryId);
  const subs = (l.subcategories ?? []).map((id) => categoryById.get(id)).filter(Boolean);
  const loc = l.locations.map((x) => [x.settlement, x.address ?? "", islandById.get(x.islandId)?.name ?? ""].join(" ")).join(" ");
  return {
    name: tokens([l.name, ...(l.altNames ?? [])].join(" ")).map(stem),
    category: tokens([cat?.name, cat?.plural, ...subs.flatMap((s) => [s!.name, s!.plural])].join(" ")).map(stem),
    services: tokens((l.services ?? []).join(" ")).map(stem),
    tags: tokens([...(l.tags ?? []), ...(l.amenities ?? [])].join(" ").replace(/-/g, " ")).map(stem),
    place: tokens(loc).map(stem),
    description: tokens([l.description, l.longDescription ?? ""].join(" ")).map(stem),
  };
}

let cached: { key: unknown; index: Index } | null = null;

export function buildIndex(listings: Listing[]): Index {
  const docs: Doc[] = listings.map((l) => {
    const fields = docFields(l);
    for (const t of [l.name, ...(l.services ?? []), ...(l.tags ?? []), l.description]) addVocabulary(t, 1);
    const islandIds = new Set<string>([...l.locations.map((x) => x.islandId), ...(l.servesIslands ?? [])]);
    return {
      l,
      fields,
      len: Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, v.length])) as Record<Field, number>,
      islandIds,
      catIds: new Set([l.categoryId, ...(l.subcategories ?? [])]),
      lateNight: isLateNight(l.hours) || Boolean(l.tags?.includes("late-night")),
    };
  });
  const df = new Map<string, number>();
  for (const d of docs) {
    const seen = new Set<string>();
    for (const f of Object.values(d.fields)) for (const t of f) seen.add(t);
    for (const t of seen) df.set(t, (df.get(t) ?? 0) + 1);
  }
  const avgLen = {} as Record<Field, number>;
  for (const f of Object.keys(FIELD_WEIGHT) as Field[]) avgLen[f] = docs.reduce((s, d) => s + d.len[f], 0) / (docs.length || 1) || 1;
  return { docs, df, avgLen, n: docs.length };
}

export function getIndex(listings: Listing[], key: unknown): Index {
  if (!cached || cached.key !== key) cached = { key, index: buildIndex(listings) };
  return cached.index;
}

function bm25(index: Index, d: Doc, terms: { t: string; w: number }[]): { score: number; hits: Set<string>; nameHits: number } {
  let score = 0;
  const hits = new Set<string>();
  let nameHits = 0;
  for (const { t, w } of terms) {
    const df = index.df.get(t);
    if (!df) continue;
    const idf = Math.log(1 + (index.n - df + 0.5) / (df + 0.5));
    for (const f of Object.keys(FIELD_WEIGHT) as Field[]) {
      let tf = 0;
      for (const x of d.fields[f]) if (x === t) tf++;
      if (!tf) continue;
      hits.add(t);
      if (f === "name") nameHits++;
      const norm = tf * (K1 + 1) / (tf + K1 * (1 - B + (B * d.len[f]) / index.avgLen[f]));
      score += idf * norm * FIELD_WEIGHT[f] * w;
    }
  }
  return { score, hits, nameHits };
}

function inIsland(d: Doc, islandId: string) {
  return d.islandIds.has(islandId) || d.islandIds.has("*");
}

// ── Scoring ───────────────────────────────────────────────────────────────
interface Scored extends ResultItem {
  catMatch: number;
  textMatch: number;
}

function scoreDoc(index: Index, d: Doc, u: Understanding, terms: { t: string; w: number }[], opts: SearchOptions, catWeights: Map<string, number>): Scored | null {
  const l = d.l;
  const why: string[] = [];
  const baseTerms = terms.filter((x) => x.w >= 1);
  const expTerms = terms.filter((x) => x.w < 1);
  const { score: textBase, hits, nameHits } = bm25(index, d, baseTerms);

  let catMatch = 0;
  for (const [id, w] of catWeights) {
    const m = l.categoryId === id ? 1 : d.catIds.has(id) ? 0.75 : 0;
    if (m * w > catMatch) catMatch = m * w;
  }
  // A listing tagged with the exact word the searcher used ("accountant",
  // "golf cart") is a category match even if it is filed under a sibling
  // category: tags are explicit statements about what the business does.
  if (catMatch === 0 && catWeights.size > 0 && u.allTerms.some((t) => d.fields.tags.includes(t))) {
    catMatch = 0.6 * Math.max(...catWeights.values());
  }
  const textExp = catMatch > 0 && expTerms.length ? bm25(index, d, expTerms).score : 0;
  const text = textBase + textExp;
  const freeHits = u.freeTerms.filter((t) => hits.has(t)).length;
  const nameMatch = u.freeTerms.length > 0 && nameHits >= Math.max(1, Math.ceil(u.freeTerms.length * 0.6));

  // A document qualifies when it is in a category the query asked for, its
  // name matches, or (for words we did not understand as a category) most of
  // those words appear in it.
  if (catMatch === 0 && !nameMatch) {
    if (catWeights.size > 0) {
      if (!u.freeTerms.length || freeHits / u.freeTerms.length < 0.5 || textBase < 2) return null;
    } else {
      const coverage = u.allTerms.length ? hits.size / u.allTerms.length : 0;
      if (textBase < 1.5 || coverage < 0.34) return null;
    }
  }

  let score = catMatch * 12 + text;
  // The whole query is one of the listing's tags ("work permit", "golf cart"):
  // a precise statement of what the business does, so it outranks loose
  // category matches (where "permit" alone would mean the fish).
  const qPhrase = u.allTerms.join(" ");
  if (u.allTerms.length > 1 && (l.tags ?? []).some((t) => tokens(t).map(stem).join(" ") === qPhrase)) score += 25;
  // A query word that is one of the listing's own tags ("chinese", "sushi",
  // "golf cart") says more than the same word in a name ("Food Delite").
  const tagHits = u.allTerms.filter((t) => d.fields.tags.includes(t)).length;
  if (tagHits) score += 6 * tagHits;
  if (catMatch) why.push(categoryById.get(l.categoryId)?.name ?? "");
  if (nameMatch) {
    score += 14;
    why.push("Name matches");
  }
  // Every word of the business's name is in the query ("acropolis cafe"):
  // the searcher is asking for this place, so it beats same-category rivals.
  const query = new Set(u.allTerms);
  if (d.fields.name.length && u.freeTerms.length && d.fields.name.every((t) => query.has(t))) score += 20;

  // Settlement proximity within the chosen island.
  if (u.settlement && u.islandId) {
    const s = islandById.get(u.islandId)?.settlements.find((x) => x.name === u.settlement);
    if (s) {
      const km = Math.min(...l.locations.map((x) => haversineKm(x, s)));
      if (km < 2.5) {
        score += 9;
        why.push(`In ${u.settlement}`);
      } else if (km < 6) score += 3;
    }
  }

  // Attributes.
  const tags = new Set(l.tags ?? []);
  const attrs = new Set(u.attributes);
  if (opts.openNow) attrs.add("openNow");
  const open = openState(l, opts.now);
  if (attrs.has("family") && (tags.has("family-friendly") || tags.has("kid-friendly"))) {
    score += 4;
    why.push("Family-friendly");
  }
  if (attrs.has("budget")) {
    if ((l.priceLevel ?? 2) <= 1 || tags.has("budget") || tags.has("free")) {
      score += 4;
      why.push("Affordable");
    } else if ((l.priceLevel ?? 0) >= 4) score -= 4;
  }
  if (attrs.has("free") && tags.has("free")) {
    score += 4;
    why.push("Free");
  }
  if (attrs.has("luxury") && (l.priceLevel ?? 0) >= 3) score += 3;
  if (attrs.has("local") && (tags.has("local-food") || tags.has("local") || tags.has("culture") || l.categoryId === "bahamian-food")) {
    score += 4;
    why.push("Local favourite");
  }
  for (const [key, tag] of [["romantic", "romantic"], ["quiet", "quiet"], ["waterfront", "waterfront"], ["walkable", "walkable"], ["emergency", "emergency"]] as const) {
    if (attrs.has(key) && (tags.has(tag) || (key === "waterfront" && tags.has("views")) || (key === "walkable" && tags.has("near-cruise-port")))) {
      score += 3.5;
      why.push(ATTRIBUTE_LABELS[key]);
    }
  }
  if (attrs.has("short") && (tags.has("half-day") || tags.has("a-few-hours") || tags.has("walkable"))) {
    score += 3.5;
    why.push("Fits a few hours");
  }
  if (attrs.has("lateNight")) {
    if (d.lateNight) {
      score += 5;
      why.push("Open late");
    } else score -= 2;
  }
  if (open.known && open.open && attrs.has("openNow")) why.push("Open now");

  // Quality signals (small; relevance dominates). Bayesian rating with prior 4.0 / 10 reviews.
  if (l.rating && l.reviewCount) {
    const bayes = (l.rating * l.reviewCount + 4.0 * 10) / (l.reviewCount + 10);
    score += (bayes - 4) * (attrs.has("best") || opts.sort === "rating" ? 6 : 2.5);
  }
  if (l.verification === "verified") score += 1.2;
  if (l.verification === "public") score += 0.6;
  const completeness = [l.phone, l.website, l.hours, l.photo, l.services?.length].filter(Boolean).length / 5;
  score += completeness * 0.8;
  // Listings with a real picture come first among similar matches: a photo
  // more than a logo. Small next to a name or category match, so it reorders
  // like-for-like results rather than pulling in weak ones.
  if (l.photo) score += /logo|\.svg(\?|$)|brand|favicon/i.test(l.photo) ? 1.5 : 2.5;

  // Audience preference: a gentle nudge, never a filter.
  if (opts.audience) {
    const cat = categoryById.get(l.categoryId);
    if (cat) score += (cat.audience[opts.audience] - 0.5) * 2;
  }

  let distanceKm: number | undefined;
  if (opts.user) {
    distanceKm = Math.min(...l.locations.map((x) => haversineKm(opts.user!, x)));
    if (attrs.has("nearMe")) score += Math.max(0, 6 - Math.log2(1 + distanceKm));
  }

  return { listing: l, score, distanceKm, open, why: [...new Set(why.filter(Boolean))], catMatch, textMatch: textBase };
}

function applyFilters(items: Scored[], f: SearchFilters, attrs: Set<AttributeKey>, notices: string[]): Scored[] {
  let out = items;
  if (f.kind) out = out.filter((r) => r.listing.kind === f.kind);
  if (f.priceMax) out = out.filter((r) => !r.listing.priceLevel || r.listing.priceLevel <= f.priceMax!);
  if (f.minRating) out = out.filter((r) => (r.listing.rating ?? 0) >= f.minRating!);
  if (f.verifiedOnly) out = out.filter((r) => r.listing.verification === "verified" || r.listing.verification === "public");
  if (f.amenities?.length) out = out.filter((r) => f.amenities!.every((a) => r.listing.amenities?.includes(a) || r.listing.tags?.includes(a)));
  if (f.openNow || attrs.has("openNow")) {
    const known = out.filter((r) => r.open.known && r.open.open);
    if (known.length) out = known;
    else if (out.length) notices.push("None of these have verified hours showing them open right now, so we are showing all matches. Call ahead to check.");
  }
  if (attrs.has("lateNight")) {
    const late = out.filter((r) => r.why.includes("Open late"));
    if (late.length) out = late;
    else if (out.length) notices.push("We could not confirm late opening hours for these. Call ahead.");
  }
  return out;
}

function sortItems(items: Scored[], sort: SortKey | undefined, attrs: Set<AttributeKey>) {
  const s = sort ?? (attrs.has("nearMe") && items.some((i) => i.distanceKm !== undefined) ? "distance" : "relevance");
  const cmp: Record<SortKey, (a: Scored, b: Scored) => number> = {
    relevance: (a, b) => b.score - a.score,
    rating: (a, b) => (b.listing.rating ?? 0) - (a.listing.rating ?? 0) || b.score - a.score,
    distance: (a, b) => (a.distanceKm ?? 1e9) - (b.distanceKm ?? 1e9),
    name: (a, b) => a.listing.name.localeCompare(b.listing.name),
  };
  return items.sort(cmp[s]);
}

function strip(s: Scored): ResultItem {
  const { catMatch: _c, textMatch: _t, ...rest } = s;
  void _c;
  void _t;
  return rest;
}

// ── Guides & events (info layer) ─────────────────────────────────────────
function matchGuides(u: Understanding, islandId: string | undefined, catIds: string[], audience?: Audience): Guide[] {
  const terms = new Set(u.allTerms);
  return allGuides
    .map((g) => {
      let s = 0;
      const text = new Set(tokens([g.title, g.summary, g.tags.join(" "), g.body.join(" ")].join(" ")).map(stem));
      for (const t of terms) if (text.has(t)) s += 1;
      for (const tag of g.tags) if (normalize(u.normalized).includes(normalize(tag))) s += 2.5;
      for (const c of catIds) if (g.categoryIds.includes(c)) s += 2;
      if (islandId && (g.islandIds.includes(islandId) || g.islandIds.includes("*"))) s += 1;
      if (islandId && !g.islandIds.includes(islandId) && !g.islandIds.includes("*")) s -= 8;
      if (audience && g.audience === audience) s += 0.5;
      return { g, s };
    })
    .filter((x) => x.s >= 4)
    .sort((a, b) => b.s - a.s)
    .slice(0, 3)
    .map((x) => x.g);
}

function matchEvents(u: Understanding, islandId: string | undefined, catIds: string[]): EventItem[] {
  const wantsEvents = catIds.includes("events") || catIds.includes("entertainment") || u.allTerms.some((t) => ["festival", "regatta", "junkanoo", "event", "parade", "weekend", "tonight"].includes(t));
  if (!wantsEvents) return [];
  return allEvents.filter((e) => !islandId || e.islandId === islandId).slice(0, 4);
}

// ── Main entry ────────────────────────────────────────────────────────────
export function search(listings: Listing[], indexKey: unknown, rawQuery: string, opts: SearchOptions = {}): SearchResponse {
  const t0 = performance.now();
  const index = getIndex(listings, indexKey);
  const query = rawQuery.trim().slice(0, 200);
  const u = understand(query, { correct: !opts.noCorrect });
  const notices: string[] = [];
  const page = Math.max(1, opts.page ?? 1);
  const pageSize = Math.min(50, opts.pageSize ?? 20);

  // Explicit filters override what we parsed.
  const islandId = opts.island && islandById.has(opts.island) ? opts.island : u.islandId;
  if (opts.island && u.islandId && opts.island !== u.islandId) u.settlement = undefined;
  const catWeights = new Map<string, number>(u.categories.map((c) => [c.id, c.weight]));
  if (opts.category && categoryById.has(opts.category)) {
    catWeights.clear();
    catWeights.set(opts.category, 1);
  }
  const attrs = new Set(u.attributes);

  // Query terms for BM25: words not consumed by a place phrase. Category
  // synonyms are added at a low weight (query expansion).
  const placeWords = new Set<string>();
  if (islandId) {
    const isl = islandById.get(islandId)!;
    for (const p of [isl.name, isl.short, ...isl.aliases, ...isl.settlements.map((s) => s.name)]) for (const w of tokens(p)) placeWords.add(stem(w));
  }
  const attrWords = new Set(Object.values({} as Record<string, string>));
  const base = u.allTerms.filter((t) => !placeWords.has(t) && !attrWords.has(t));
  const terms: { t: string; w: number }[] = base.map((t) => ({ t, w: 1 }));
  for (const [id] of catWeights) {
    const c = categoryById.get(id)!;
    for (const syn of c.synonyms.slice(0, 8)) for (const w of tokens(syn)) if (!terms.some((x) => x.t === stem(w))) terms.push({ t: stem(w), w: 0.25 });
  }

  // Score everything once; filter by place afterwards (so we can fall back).
  const scored: Scored[] = [];
  for (const d of index.docs) {
    const s = scoreDoc(index, d, u, terms, opts, catWeights);
    if (s) scored.push(s);
  }

  // Browse mode: the query named only a place and/or a quality ("andros",
  // "honeymoon", "cheap things nassau") or only stopwords ("bahamas").
  // Every listing qualifies; place, attributes and quality do the ranking.
  const browse = catWeights.size === 0 && u.freeTerms.length === 0 && query.length > 0;
  if (browse) {
    const every = new Map(categories.map((c) => [c.id, 0.5]));
    scored.length = 0;
    for (const d of index.docs) {
      const s = scoreDoc(index, d, u, terms, opts, every);
      if (s) {
        s.why = s.why.filter((w) => w !== categoryById.get(s.listing.categoryId)?.name);
        scored.push(s);
      }
    }
    if (attrs.size) {
      const matched = scored.filter((s) => s.why.length > 0);
      if (matched.length) scored.splice(0, scored.length, ...matched);
    }
  }

  const docById = new Map(index.docs.map((d) => [d.l.id, d]));
  const inPlace = (s: Scored, id: string) => inIsland(docById.get(s.listing.id)!, id);
  const hasQuery = query.length > 0 || catWeights.size > 0;

  // Facets come from the unfiltered candidate set.
  const facetIsl = new Map<string, number>();
  const facetCat = new Map<string, number>();
  const amenitySet = new Set<string>();
  for (const s of scored) {
    for (const i of docById.get(s.listing.id)!.islandIds) if (i !== "*") facetIsl.set(i, (facetIsl.get(i) ?? 0) + 1);
    facetCat.set(s.listing.categoryId, (facetCat.get(s.listing.categoryId) ?? 0) + 1);
    for (const a of s.listing.amenities ?? []) amenitySet.add(a);
  }

  let primary = islandId ? scored.filter((s) => inPlace(s, islandId)) : scored;
  primary = applyFilters(primary, opts, attrs, notices);
  sortItems(primary, opts.sort, attrs);

  // A query that spells out a whole business name finds that business first,
  // even when a word in the name is also a place ("Oh Andros" is in Nassau,
  // "Staniel Cay Yacht Club" names a settlement).
  if (!opts.island && !opts.category) {
    const q = new Set(u.allTerms);
    const named = index.docs.filter((d) => d.fields.name.length >= 2 && q.size <= d.fields.name.length + 1 && d.fields.name.every((t) => q.has(t)));
    for (const d of named.reverse()) {
      const i = primary.findIndex((s) => s.listing.id === d.l.id);
      const item: Scored = i >= 0 ? primary.splice(i, 1)[0] : { listing: d.l, score: 100, open: openState(d.l, opts.now), why: ["Name matches"], catMatch: 0, textMatch: 0 };
      primary.unshift(item);
    }
  }

  // Decide the layer we are answering from.
  let layer: SearchLayer = "none";
  if (primary.length) {
    if (u.corrected) layer = "fuzzy";
    else if (u.categories.some((c) => c.source === "intent" || c.source === "concept") && !u.categories.some((c) => c.source === "name" || c.source === "synonym")) layer = "semantic";
    else layer = "exact";
  }

  // ── Layer 4: related alternatives when the primary set is thin ──
  const related: RelatedGroup[] = [];
  const primaryIds = new Set(primary.map((p) => p.listing.id));
  const topCatId = opts.category ?? u.categories[0]?.id;
  const topCat = topCatId ? categoryById.get(topCatId) : undefined;
  const islandName = islandId ? islandById.get(islandId)!.name : undefined;

  if (primary.length < 3 && hasQuery) {
    // 4a. Related categories in the same place.
    if (topCat && islandId) {
      const relCats = topCat.related;
      const items = listings
        .filter((l) => !primaryIds.has(l.id) && (relCats.includes(l.categoryId) || l.subcategories?.some((s) => relCats.includes(s))) && inIsland(docById.get(l.id)!, islandId))
        .map((l) => scoreDoc(index, docById.get(l.id)!, u, terms, opts, new Map(relCats.map((c, i) => [c, 1 - i * 0.1]))))
        .filter((x): x is Scored => Boolean(x));
      sortItems(items, "relevance", attrs);
      if (items.length) {
        const names = [...new Set(items.slice(0, 6).map((i) => categoryById.get(i.listing.categoryId)!.plural.toLowerCase()))].slice(0, 3);
        related.push({
          title: `Related on ${islandName}`,
          reason: `${names.join(", ")} on ${islandName} may be able to help.`,
          q: `${names[0]} in ${islandById.get(islandId)!.short}`,
          island: islandId,
          items: items.slice(0, 6).map(strip),
        });
        items.slice(0, 6).forEach((i) => primaryIds.add(i.listing.id));
      }
    }
    // 4b. The same need on nearby islands.
    if (islandId) {
      const neighbours = islandById.get(islandId)!.neighbours;
      for (const nb of neighbours) {
        const items = scored.filter((s) => !primaryIds.has(s.listing.id) && inPlace(s, nb) && (s.catMatch > 0.5 || s.textMatch > 3));
        sortItems(items, "relevance", attrs);
        if (items.length) {
          const nbName = islandById.get(nb)!.name;
          related.push({
            title: `${topCat ? topCat.plural : "Matches"} on ${nbName}`,
            reason: `${nbName} is close to ${islandName}. Some providers travel or ship between islands; ask before booking.`,
            q: query,
            island: nb,
            items: items.slice(0, 4).map(strip),
          });
          items.slice(0, 4).forEach((i) => primaryIds.add(i.listing.id));
        }
        if (related.length >= 3) break;
      }
    }
    // 4c. Without a place: widen to related categories anywhere.
    if (!islandId && topCat && primary.length === 0) {
      const items = scored.filter((s) => topCat.related.includes(s.listing.categoryId));
      if (items.length) related.push({ title: `Related to ${topCat.plural.toLowerCase()}`, reason: "Close matches from related categories.", q: topCat.related[0], items: items.slice(0, 6).map(strip) });
    }
    if (primary.length === 0 && related.length) layer = "related";
  }

  // ── Layer 4c: closest partial matches (prefixes, shared fragments) ──
  if (primary.length === 0 && related.length === 0 && hasQuery) {
    const words = u.allTerms.filter((t) => t.length >= 3);
    if (words.length) {
      const grams = words.map((w) => trigrams(w));
      const loose: Scored[] = [];
      for (const d of index.docs) {
        if (islandId && !inIsland(d, islandId)) continue;
        const bag = new Set([...d.fields.name, ...d.fields.category, ...d.fields.services, ...d.fields.tags, ...d.fields.description]);
        let score = 0;
        words.forEach((w, wi) => {
          let best = 0;
          for (const t of bag) {
            if (t === w) best = Math.max(best, 1);
            else if (t.startsWith(w) || (w.startsWith(t) && t.length >= 4)) best = Math.max(best, 0.8);
            else if (w.length >= 4 && t.length >= 4 && Math.abs(t.length - w.length) <= 3) {
              const j = jaccard(grams[wi], trigrams(t));
              if (j >= 0.42) best = Math.max(best, j);
            }
          }
          score += best;
        });
        if (score >= 0.6) {
          const s = scoreDoc(index, d, u, [], opts, new Map([[d.l.categoryId, 0.01]]));
          if (s) loose.push({ ...s, score: score * 10 + s.score * 0.1, why: [] });
        }
      }
      loose.sort((x, y) => y.score - x.score);
      if (loose.length) {
        related.push({ title: "Closest matches", reason: `Nothing matched “${query}” exactly. These share part of what you typed.`, q: query, island: islandId, items: loose.slice(0, 8).map(strip) });
        layer = "related";
      }
    }
  }

  // ── Layer 4d: never empty: well-reviewed places where you're looking ──
  if (primary.length === 0 && related.length === 0 && hasQuery) {
    const pool = index.docs.filter((d) => !islandId || inIsland(d, islandId)).map((d) => scoreDoc(index, d, u, [], opts, new Map([[d.l.categoryId, 1]]))).filter((x): x is Scored => Boolean(x));
    sortItems(pool, "rating", attrs);
    const variety = pool.filter((x, i, arr) => arr.findIndex((y) => y.listing.categoryId === x.listing.categoryId) === i).slice(0, 6);
    if (variety.length) {
      related.push({ title: islandName ? `Popular on ${islandName}` : "Popular across The Bahamas", reason: "We couldn't match your words to anything listed, so here are well-reviewed places to start from. Try fewer or different words.", q: "", island: islandId, items: variety.map(strip) });
      layer = "related";
    }
  }

  // ── Layer 5: guides, events and public information ──
  const catIds = [...catWeights.keys()];
  const guides = matchGuides(u, islandId, catIds, opts.audience);
  const evs = matchEvents(u, islandId, catIds);
  if (layer === "none" && (guides.length || evs.length)) layer = "info";

  // ── Honest notices ──
  if (primary.length === 0 && hasQuery) {
    const what = topCat ? topCat.plural.toLowerCase() : `“${query}”`;
    if (islandName) notices.unshift(`We don't have any ${what} listed on ${islandName} yet.${related.length ? " Here are the closest useful alternatives." : ""}`);
    else notices.unshift(`We couldn't find an exact match for “${query}”.${related.length || guides.length ? " Here are the closest useful alternatives." : ""}`);
  } else if (primary.length > 0 && primary.length < 3 && islandName && topCat) {
    notices.push(`Only ${primary.length} ${primary.length === 1 ? topCat.name.toLowerCase() : topCat.plural.toLowerCase()} listed on ${islandName} so far, so we've added nearby alternatives.`);
  }

  // ── Sponsored slot (selected from relevant candidates only, never re-ranked into organic) ──
  const sponsorPool = (islandId ? scored.filter((s) => inPlace(s, islandId)) : scored).filter((s) => s.listing.tier !== "free" && s.catMatch >= 0.7);
  const sponsored = sponsorPool
    .sort((a, b) => (b.listing.tier === "premium" ? 1 : 0) - (a.listing.tier === "premium" ? 1 : 0) || b.score - a.score)
    .slice(0, 2)
    .map(strip);

  // ── Suggestions (related searches) ──
  const suggestions: SearchResponse["suggestions"] = [];
  if (topCat) {
    for (const rc of topCat.related.slice(0, 3)) {
      const c = categoryById.get(rc)!;
      suggestions.push({ label: islandId ? `${c.plural} in ${islandById.get(islandId)!.short}` : c.plural, q: c.plural.toLowerCase(), island: islandId });
    }
    for (const isl of islands.filter((i) => i.id !== islandId && (facetIsl.get(i.id) ?? 0) > 0).slice(0, 3)) suggestions.push({ label: `${topCat.plural} in ${isl.short}`, q: topCat.plural.toLowerCase(), island: isl.id });
  } else if (!primary.length) {
    for (const c of ["restaurants", "tours", "beaches", "transportation"]) suggestions.push({ label: categoryById.get(c)!.plural, q: categoryById.get(c)!.plural.toLowerCase(), island: islandId });
  }

  const total = primary.length;
  const results = primary.slice((page - 1) * pageSize, page * pageSize).map(strip);

  return {
    query,
    corrected: u.corrected,
    understanding: {
      categories: [...catWeights.keys()].map((id) => ({ id, name: categoryById.get(id)!.plural, source: u.categories.find((c) => c.id === id)?.source ?? "filter" })),
      island: islandId ? { id: islandId, name: islandById.get(islandId)!.name } : undefined,
      settlement: u.settlement,
      attributes: u.attributes.map((key) => ({ key, label: ATTRIBUTE_LABELS[key] })),
    },
    layer,
    total,
    page,
    pageSize,
    results,
    sponsored,
    related,
    guides,
    events: evs,
    notices,
    suggestions,
    facets: {
      islands: islands.map((i) => ({ id: i.id, name: i.name, count: facetIsl.get(i.id) ?? 0 })),
      categories: [...facetCat.entries()].sort((a, b) => b[1] - a[1]).map(([id, count]) => ({ id, name: categoryById.get(id)!.plural, count })),
      amenities: [...amenitySet].sort(),
    },
    tookMs: Math.round(performance.now() - t0),
  };
}

export { categories };
