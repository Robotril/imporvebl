import "server-only";
import { allListings, displayRating } from "./repository";
import { runSearch, popularSearches } from "./search/service";
import { events } from "./data/guides";
import { categories } from "./data/categories";
import type { Audience, Listing } from "./types";

export function homeData(audience: Audience) {
  const listings = allListings();
  const picks = audience === "local" ? ["plumbers in nassau", "mechanic", "doctor", "grocery"] : ["conch salad", "things to do in exuma", "hotels", "airport transportation"];
  const popular = picks
    .map((q) => runSearch(q, { audience, log: false, pageSize: 2 }).results[0])
    .filter(Boolean)
    .map((r) => r!.listing);

  const featured = listings.filter((l) => l.tier !== "free").sort((a, b) => (a.tier === "premium" ? -1 : 1) - (b.tier === "premium" ? -1 : 1)).slice(0, 3);

  // Hidden gems: excellent ratings from a small number of reviews, or quiet/local places.
  const gems = listings
    .filter((l) => l.tier === "free" && ((l.rating ?? 0) >= 4.5 && (l.reviewCount ?? 0) < 130 || l.tags?.includes("quiet")))
    .sort((a, b) => (b.rating ?? 4.2) - (a.rating ?? 4.2))
    .filter((l, i, arr) => arr.findIndex((x) => x.locations[0]?.islandId === l.locations[0]?.islandId) === i || i < 3)
    .slice(0, 6);

  const month = new Date().getMonth() + 1;
  const upcoming = [...events].filter((e) => e.verification !== "sample").sort((a, b) => ((a.month - month + 12) % 12) - ((b.month - month + 12) % 12)).slice(0, 5);

  const countByIsland = new Map<string, number>();
  for (const l of listings) for (const loc of l.locations) countByIsland.set(loc.islandId, (countByIsland.get(loc.islandId) ?? 0) + 1);

  const countByCategory = new Map<string, number>();
  for (const l of listings) for (const c of [l.categoryId, ...(l.subcategories ?? [])]) countByCategory.set(c, (countByCategory.get(c) ?? 0) + 1);

  // Homepage row: real businesses with photos first (photos before logos),
  // newest first within each, one per category so the row shows the range.
  const isLogo = (p: string) => /logo|\.svg(\?|$)|brand|favicon/i.test(p);
  const pic = (l: Listing) => (!l.photo ? 0 : isLogo(l.photo) ? 1 : 2);
  const seenCat = new Set<string>();
  const recent = [...listings]
    .filter((l) => l.verification !== "sample" && l.kind === "business")
    .sort((a, b) => pic(b) - pic(a) || (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""))
    .filter((l) => (seenCat.has(l.categoryId) ? false : (seenCat.add(l.categoryId), true)))
    .slice(0, 8);

  return {
    recent,
    popular,
    featured,
    gems,
    upcoming,
    countByIsland,
    countByCategory,
    searches: popularSearches(audience, 12),
    total: listings.length,
    categoriesCount: categories.length,
    rating: (l: Listing) => displayRating(l),
  };
}
