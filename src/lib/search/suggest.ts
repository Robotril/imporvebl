// Layer 6: autocomplete. Categories, places, businesses and popular searches,
// tolerant of typos in the last word being typed.

import type { Audience, Listing } from "../types";
import { categories, localCategoryOrder, visitorCategoryOrder } from "../data/categories";
import { islandById, islands } from "../data/islands";
import { editDistance, normalize } from "./text";
import { correctWord } from "./understand";

export interface Suggestion {
  type: "category" | "place" | "business" | "popular";
  label: string;
  detail?: string;
  q?: string;
  island?: string;
  href?: string;
}

export const POPULAR = {
  visitor: ["Best conch salad in Nassau", "Things to do in Exuma", "Family-friendly activities in Eleuthera", "Where to rent a boat", "Best beaches near me", "Restaurants open late", "Local Bahamian food", "Transportation from the airport", "Hotels near Cable Beach", "Swimming pigs tour"],
  local: ["Plumbers in Nassau", "Electricians in Freeport", "Grocery stores in Eleuthera", "Doctors and clinics", "Mechanics near me", "Lawyers", "Hardware stores", "Delivery services", "Agricultural suppliers", "Passport office"],
};

function prefixScore(text: string, q: string): number {
  const t = normalize(text);
  if (t.startsWith(q)) return 3;
  if (t.split(" ").some((w) => w.startsWith(q))) return 2;
  if (t.includes(q)) return 1;
  // typo-tolerant prefix: compare q with the same-length prefix of each word
  if (q.length >= 4 && t.split(" ").some((w) => editDistance(w.slice(0, q.length), q, 1) <= 1)) return 0.8;
  return 0;
}

export function suggest(listings: Listing[], raw: string, opts: { island?: string; audience?: Audience; popular?: string[] } = {}): Suggestion[] {
  const q = normalize(raw);
  const audience = opts.audience ?? "visitor";
  const islandShort = opts.island ? islandById.get(opts.island)?.short : undefined;

  if (!q) {
    const order = audience === "local" ? localCategoryOrder : visitorCategoryOrder;
    const pop = (opts.popular?.length ? opts.popular : POPULAR[audience]).slice(0, 5);
    return [
      ...pop.map((p) => ({ type: "popular" as const, label: p, q: p, island: opts.island })),
      ...order.slice(0, 4).map((id) => {
        const c = categories.find((x) => x.id === id)!;
        return { type: "category" as const, label: islandShort ? `${c.plural} in ${islandShort}` : c.plural, q: c.plural.toLowerCase(), island: opts.island };
      }),
    ];
  }

  // Work on the last word being typed, with earlier words as context.
  const words = q.split(" ");
  const last = words[words.length - 1];
  const lastFixed = last.length >= 4 ? correctWord(last) ?? last : last;
  const qq = [...words.slice(0, -1), lastFixed].join(" ");

  const out: (Suggestion & { s: number })[] = [];

  for (const c of categories) {
    let best = 0;
    for (const p of [c.plural, c.name, ...c.synonyms]) best = Math.max(best, prefixScore(p, qq), prefixScore(p, lastFixed) * 0.8);
    if (best > 0) {
      const weight = c.audience[audience];
      out.push({ type: "category", label: islandShort ? `${c.plural} in ${islandShort}` : c.plural, q: c.plural.toLowerCase(), island: opts.island, s: best * 2 + weight, detail: "Category", raw: best } as Suggestion & { s: number });
    }
  }
  // Typo-tolerant category matches only when nothing matches the prefix as typed.
  if (out.some((x) => (x as { raw?: number }).raw! >= 1.6)) {
    for (let i = out.length - 1; i >= 0; i--) if ((out[i] as { raw?: number }).raw! < 1.6) out.splice(i, 1);
  }
  for (const i of islands) {
    const best = Math.max(prefixScore(i.name, qq), ...i.aliases.map((a) => prefixScore(a, qq)), prefixScore(i.name, lastFixed) * 0.9);
    if (best > 0) out.push({ type: "place", label: i.name, detail: "Island", href: `/islands/${i.id}`, s: best * 2 + 0.5 });
    for (const st of i.settlements) {
      const sb = prefixScore(st.name, lastFixed);
      if (sb >= 2) out.push({ type: "place", label: st.name, detail: i.name, q: words.length > 1 ? `${words.slice(0, -1).join(" ")} in ${st.name}` : st.name, island: i.id, s: sb * 1.5 });
    }
  }
  for (const l of listings) {
    const best = Math.max(prefixScore(l.name, qq), ...(l.altNames ?? []).map((a) => prefixScore(a, qq)));
    if (best >= 2) {
      const isl = islandById.get(l.locations[0]?.islandId ?? "");
      out.push({ type: "business", label: l.name, detail: [l.locations[0]?.settlement, isl?.short].filter(Boolean).join(", "), href: `/business/${l.slug}`, s: best * 1.6 + (opts.island && l.locations[0]?.islandId === opts.island ? 1 : 0) });
    }
  }
  for (const p of [...(opts.popular ?? []), ...POPULAR[audience], ...POPULAR[audience === "local" ? "visitor" : "local"]]) {
    const best = prefixScore(p, qq);
    if (best >= 1) out.push({ type: "popular", label: p, q: p, s: best * 1.4 });
  }

  // De-duplicate by label, best first, and keep a balanced mix.
  const seen = new Set<string>();
  const sorted = out.sort((a, b) => b.s - a.s).filter((x) => (seen.has(x.label) ? false : (seen.add(x.label), true)));
  const take = (t: Suggestion["type"], n: number) => sorted.filter((x) => x.type === t).slice(0, n);
  const mixed = [...take("category", 3), ...take("place", 2), ...take("business", 3), ...take("popular", 2)].sort((a, b) => b.s - a.s);
  return mixed.slice(0, 8).map(({ s: _s, ...x }) => {
    void _s;
    delete (x as { raw?: number }).raw;
    return x;
  });
}
