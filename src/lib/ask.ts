import "server-only";
import { understand } from "./search/understand";
import { runSearch } from "./search/service";
import { categoryById } from "./data/categories";
import { islandById } from "./data/islands";
import type { Audience } from "./types";
import type { ResultItem } from "./search/engine";

// "Ask The Bahamas": turns one plain-language request into several searches
// and assembles the answer ONLY from indexed listings and guides. Nothing is
// generated or invented. A language model can later be added to phrase the
// summary, but it must be given these results as its only source.

export interface AskSection {
  title: string;
  q: string;
  island?: string;
  items: ResultItem[];
  empty?: string;
}

export interface AskAnswer {
  question: string;
  islandName?: string;
  summary: string;
  notes: string[];
  sections: AskSection[];
}

const DAYS = /(\b(one|two|three|four|five|six|seven|\d+)\s+(day|days|night|nights)\b|weekend|week\b)/i;

export function ask(question: string, audience: Audience): AskAnswer {
  const q = question.trim().slice(0, 400);
  const whole = understand(q);
  const island = whole.islandId;
  const attrs = whole.attributes;

  // Split into clauses so "local food, beaches, and cheap activities" yields three needs.
  const clauses = q.split(/,|;|\band\b|\balso\b|\bplus\b|\bthen\b/i).map((c) => c.trim()).filter((c) => c.length > 2);
  const wanted: { id: string; clause: string }[] = [];
  for (const c of [q, ...clauses]) {
    const u = understand(c);
    for (const cat of u.categories.slice(0, c === q ? 2 : 3)) if (!wanted.some((w) => w.id === cat.id)) wanted.push({ id: cat.id, clause: c });
  }
  // Visitors planning a stay usually need to get around.
  if (audience === "visitor" && island && wanted.length && !wanted.some((w) => ["transportation", "car-rentals"].includes(w.id)) && DAYS.test(q)) wanted.push({ id: "transportation", clause: "transportation" });

  const attrWords = attrs.filter((a) => a !== "nearMe").map((a) => ({ budget: "affordable", family: "family friendly", local: "local", lateNight: "open late", free: "free", quiet: "quiet", romantic: "romantic", luxury: "upscale", short: "a few hours", waterfront: "waterfront", walkable: "walkable", emergency: "emergency", openNow: "open now", best: "best" } as Record<string, string>)[a] ?? "");

  const seen = new Set<string>();
  const sections: AskSection[] = wanted.slice(0, 6).map(({ id }) => {
    const cat = categoryById.get(id)!;
    const sq = [cat.plural.toLowerCase(), ...attrWords].join(" ");
    const res = runSearch(sq, { island, audience, category: id, log: false, pageSize: 6 });
    const items = [...res.results, ...res.related.flatMap((g) => g.items)].filter((r) => (seen.has(r.listing.id) ? false : (seen.add(r.listing.id), true))).slice(0, 3);
    return {
      title: cat.plural,
      q: sq,
      island,
      items,
      empty: items.length ? undefined : `Nothing listed yet for ${cat.plural.toLowerCase()}${island ? ` on ${islandById.get(island)!.short}` : ""}.`,
    };
  });

  const notes: string[] = [];
  if (attrs.includes("budget")) notes.push("Ranked with lower prices and free places first.");
  if (attrs.includes("family")) notes.push("Family-friendly places are ranked higher.");
  if (DAYS.test(q)) notes.push(`For a ${q.match(DAYS)![0]}, pick one or two from each list; distances between settlements can be long.`);
  if (!island) notes.push("Tell me which island for answers closer to you, for example “in Exuma”.");

  const islandName = island ? islandById.get(island)!.name : undefined;
  const summary = sections.length
    ? `Here's what you can explore${islandName ? ` on ${islandName}` : ""}: ${sections.map((s) => s.title.toLowerCase()).join(", ")}.`
    : "I couldn't match that to anything listed yet. Try naming what you want to do or find, and where.";

  if (!sections.length) {
    const fallback = runSearch(q, { audience, island, log: true });
    if (fallback.results.length) sections.push({ title: "Closest matches", q, island, items: fallback.results.slice(0, 5) });
  }

  return { question: q, islandName, summary, notes, sections };
}
