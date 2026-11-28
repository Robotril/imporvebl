// Query understanding: spelling correction, phrase detection (categories,
// places, attributes) and concept matching for natural-language queries.

import { categories } from "../data/categories";
import { islands } from "../data/islands";
import { editDistance, maxEditsFor, normalize, phoneticKey, stem, STOPWORDS } from "./text";

export type AttributeKey =
  | "openNow"
  | "lateNight"
  | "family"
  | "budget"
  | "free"
  | "luxury"
  | "local"
  | "romantic"
  | "quiet"
  | "waterfront"
  | "walkable"
  | "emergency"
  | "short"
  | "nearMe"
  | "best";

export const ATTRIBUTE_PHRASES: Record<AttributeKey, string[]> = {
  openNow: ["open now", "open right now", "open today", "currently open"],
  lateNight: ["open late", "late night", "late", "after midnight", "after hours", "midnight", "all night"],
  family: ["family", "family friendly", "kid friendly", "kids", "kid", "children", "child", "toddler", "toddlers", "my children", "my kids", "with the kids", "whole family"],
  budget: ["cheap", "affordable", "budget", "inexpensive", "not too expensive", "not expensive", "low cost", "reasonably priced", "on a budget", "value"],
  free: ["free", "no cost", "free of charge"],
  luxury: ["luxury", "upscale", "fancy", "high end", "fine dining", "five star", "5 star", "exclusive"],
  local: ["local", "bahamian", "authentic", "native", "like a local", "locals"],
  romantic: ["romantic", "date night", "honeymoon", "honeymooners", "couple", "couples", "anniversary", "proposal"],
  quiet: ["quiet", "secluded", "peaceful", "hidden", "hidden gem", "hidden gems", "uncrowded", "off the beaten path", "deserted", "private"],
  waterfront: ["waterfront", "on the water", "ocean view", "sea view", "harbour view", "views", "view"],
  walkable: ["walking distance", "walkable", "on foot", "cruise port", "cruise ship", "from the ship", "near the port"],
  emergency: ["emergency", "24 hour", "24 hours", "urgent", "asap", "right away"],
  short: ["three hours", "3 hours", "two hours", "2 hours", "few hours", "a few hours", "couple hours", "couple of hours", "half day", "layover", "short trip", "an afternoon", "one day", "a day"],
  nearMe: ["near me", "nearby", "close to me", "around me", "closest", "nearest", "close by", "around here"],
  best: ["best", "top rated", "highest rated", "top", "most popular", "popular", "recommended", "must see", "must do"],
};

export const ATTRIBUTE_LABELS: Record<AttributeKey, string> = {
  openNow: "Open now",
  lateNight: "Open late",
  family: "Family-friendly",
  budget: "Affordable",
  free: "Free",
  luxury: "Upscale",
  local: "Local & Bahamian",
  romantic: "Romantic",
  quiet: "Quiet",
  waterfront: "Waterfront",
  walkable: "Walkable",
  emergency: "Emergency service",
  short: "A few hours",
  nearMe: "Near you",
  best: "Highly rated",
};

type PhraseTarget =
  | { type: "category"; id: string; weight: number; source: "name" | "synonym" | "intent" }
  | { type: "island"; id: string; settlement?: string }
  | { type: "attr"; key: AttributeKey };

const keyOf = (phrase: string) =>
  normalize(phrase)
    .split(" ")
    .filter(Boolean)
    .map(stem)
    .join(" ");

// ── Build the lexicon once ────────────────────────────────────────────────
const phrases = new Map<string, PhraseTarget[]>();
function addPhrase(p: string, t: PhraseTarget) {
  const k = keyOf(p);
  if (!k) return;
  const list = phrases.get(k) ?? [];
  if (!list.some((x) => JSON.stringify(x) === JSON.stringify(t))) list.push(t);
  phrases.set(k, list);
}

for (const c of categories) {
  addPhrase(c.name, { type: "category", id: c.id, weight: 1, source: "name" });
  addPhrase(c.plural, { type: "category", id: c.id, weight: 1, source: "name" });
  for (const s of c.synonyms) addPhrase(s, { type: "category", id: c.id, weight: 0.95, source: "synonym" });
  for (const s of c.intents ?? []) addPhrase(s, { type: "category", id: c.id, weight: 0.85, source: "intent" });
}
for (const i of islands) {
  addPhrase(i.name, { type: "island", id: i.id });
  addPhrase(i.short, { type: "island", id: i.id });
  for (const a of i.aliases) addPhrase(a, { type: "island", id: i.id });
  for (const s of i.settlements) {
    addPhrase(s.name, { type: "island", id: i.id, settlement: s.name });
    for (const a of s.aliases ?? []) addPhrase(a, { type: "island", id: i.id, settlement: s.name });
  }
}
for (const [k, list] of Object.entries(ATTRIBUTE_PHRASES)) for (const p of list) addPhrase(p, { type: "attr", key: k as AttributeKey });

const UMBRELLA_ACTIVITY = new Set(
  ["things to do", "activities", "activity", "attractions", "attraction", "something fun", "something to do", "fun to do", "what to do", "family activities", "with my children", "with kids", "kid friendly", "keep the kids busy", "day out", "adventure", "a few hours", "half day"].map((p) => keyOf(p)),
);

const MAX_PHRASE = Math.max(...[...phrases.keys()].map((k) => k.split(" ").length));

// Vocabulary for spelling correction: every word in the lexicon, plus words
// from indexed documents (added by the engine).
const vocab = new Map<string, number>(); // raw (unstemmed) word → weight
const byPhonetic = new Map<string, string[]>();
function addWord(w: string, weight: number) {
  if (w.length < 3 || /\d/.test(w)) return;
  const had = vocab.has(w);
  vocab.set(w, (vocab.get(w) ?? 0) + weight);
  if (!had) {
    const pk = phoneticKey(w);
    const l = byPhonetic.get(pk) ?? [];
    l.push(w);
    byPhonetic.set(pk, l);
  }
}
for (const c of categories) for (const p of [c.name, c.plural, ...c.synonyms, ...(c.intents ?? [])]) for (const w of normalize(p).split(" ")) addWord(w, 5);
for (const i of islands) for (const p of [i.name, ...i.aliases, ...i.settlements.flatMap((s) => [s.name, ...(s.aliases ?? [])])]) for (const w of normalize(p).split(" ")) addWord(w, 5);
for (const list of Object.values(ATTRIBUTE_PHRASES)) for (const p of list) for (const w of normalize(p).split(" ")) addWord(w, 3);

export function addVocabulary(text: string, weight = 1) {
  for (const w of normalize(text).split(" ")) addWord(w, weight);
}

const COMMON = new Set([...STOPWORDS, "want", "like", "go", "going", "visit", "visiting", "staying", "stay", "day", "days", "two", "three", "for", "with", "someone", "anyone", "help", "hours", "things", "thing", "fun", "do", "see", "eat", "time", "much", "not", "too", "very", "really", "also", "and", "but", "have", "has", "had", "you", "your", "they", "their", "out", "up", "just", "new", "old", "big", "small"]);

/** Correct one word against the vocabulary. Returns null when no confident correction exists. */
export function correctWord(w: string): string | null {
  if (vocab.has(w) || COMMON.has(w) || w.length < 4 || /\d/.test(w)) return null;
  const max = maxEditsFor(w);
  let best: { w: string; d: number; f: number } | null = null;
  const consider = (cand: string, bonus = 0) => {
    // Sound-alike candidates may be further away ("resteraunt" → "restaurant",
    // "electrishun" → "electrician"): sounding the same is strong evidence.
    const allowed = bonus ? max + 2 : max;
    const raw = editDistance(w, cand, allowed);
    if (raw > allowed) return;
    const d = raw - bonus;
    const f = vocab.get(cand) ?? 0;
    if (!best || d < best.d || (d === best.d && f > best.f)) best = { w: cand, d, f };
  };
  for (const cand of byPhonetic.get(phoneticKey(w)) ?? []) consider(cand, 0.5);
  if (!best) for (const cand of vocab.keys()) if (Math.abs(cand.length - w.length) <= max && cand[0] === w[0]) consider(cand);
  if (!best) for (const cand of vocab.keys()) if (Math.abs(cand.length - w.length) <= 1) consider(cand);
  return best ? (best as { w: string }).w : null;
}

export interface Understanding {
  raw: string;
  normalized: string;
  corrected?: string; // set only when a correction changed the query
  categories: { id: string; weight: number; source: "name" | "synonym" | "intent" | "concept" }[];
  islandId?: string;
  settlement?: string;
  attributes: AttributeKey[];
  freeTerms: string[]; // stemmed words not consumed by a phrase
  allTerms: string[]; // stemmed words of the whole (corrected) query
  matchedPhrases: string[];
}

export function understand(raw: string, { correct = true }: { correct?: boolean } = {}): Understanding {
  const normalized = normalize(raw);
  const words = normalized.split(" ").filter(Boolean);

  // 1. Spelling: correct unknown words; keep originals for display.
  let changed = false;
  const corrected = words.map((w) => {
    const c = correct ? correctWord(w) : null;
    if (c && c !== w) {
      changed = true;
      return c;
    }
    return w;
  });

  // 2. Longest-phrase matching on stemmed tokens.
  const st = corrected.map(stem);
  const used = new Array(st.length).fill(false);
  const cats = new Map<string, { id: string; weight: number; source: Understanding["categories"][number]["source"] }>();
  const attributes = new Set<AttributeKey>();
  let islandId: string | undefined;
  let settlement: string | undefined;
  const matchedPhrases: string[] = [];

  for (let i = 0; i < st.length; i++) {
    if (used[i]) continue;
    for (let len = Math.min(MAX_PHRASE, st.length - i); len >= 1; len--) {
      const k = st.slice(i, i + len).join(" ");
      const targets = phrases.get(k);
      if (!targets) continue;
      // Single stopword-like tokens must not trigger phrases ("top", "late" are fine; "a", "to" are not)
      if (len === 1 && STOPWORDS.has(corrected[i]) && !targets.some((t) => t.type === "attr")) continue;
      for (const t of targets) {
        if (t.type === "category") {
          const prev = cats.get(t.id);
          const weight = t.weight * (len > 1 ? 1.05 : 1);
          if (!prev || prev.weight < weight) cats.set(t.id, { id: t.id, weight, source: t.source });
        } else if (t.type === "island") {
          if (!islandId || (t.settlement && !settlement)) {
            islandId = t.id;
            settlement = t.settlement ?? settlement;
          }
        } else attributes.add(t.key);
      }
      matchedPhrases.push(corrected.slice(i, i + len).join(" "));
      for (let j = i; j < i + len; j++) used[j] = true;
      break;
    }
  }

  // Umbrella phrases ("things to do", "something fun") cover several kinds of activity.
  if (matchedPhrases.some((p) => UMBRELLA_ACTIVITY.has(keyOf(p)))) {
    for (const [id, w] of [["parks", 0.8], ["beaches", 0.75], ["water-sports", 0.75], ["diving", 0.7], ["entertainment", 0.6]] as const) {
      if (!cats.has(id)) cats.set(id, { id, weight: w, source: "intent" });
    }
  }

  // "local" alone is an attribute, but "local food" is the Bahamian food category (handled by phrase).
  // Ambiguity: "Cable Beach" is a place (island phrase) not the beaches category; phrase order handles it.

  const freeTerms = st.filter((w, i) => !used[i] && !STOPWORDS.has(corrected[i]) && !COMMON.has(corrected[i]));

  // 3. Concept matching for leftover words: compare with category vocabularies.
  if (freeTerms.length) {
    for (const c of categories) {
      const bag = new Set([c.name, c.plural, ...c.synonyms, ...(c.intents ?? [])].flatMap((p) => normalize(p).split(" ").map(stem)));
      let hits = 0;
      for (const t of freeTerms) if (bag.has(t)) hits++;
      if (hits) {
        const weight = 0.55 * (hits / freeTerms.length) + 0.15;
        const prev = cats.get(c.id);
        if (!prev || prev.weight < weight) cats.set(c.id, { id: c.id, weight, source: "concept" });
      }
    }
  }

  // Keep the strongest few categories; weak concept matches only if nothing stronger.
  let catList = [...cats.values()].sort((a, b) => b.weight - a.weight);
  const top = catList[0]?.weight ?? 0;
  catList = catList.filter((c) => c.weight >= top * 0.6).slice(0, 6);

  return {
    raw,
    normalized,
    corrected: changed ? corrected.join(" ") : undefined,
    categories: catList,
    islandId,
    settlement,
    attributes: [...attributes],
    freeTerms,
    allTerms: st.filter((w, i) => !STOPWORDS.has(corrected[i])),
    matchedPhrases,
  };
}
