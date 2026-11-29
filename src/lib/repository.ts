import "server-only";
import type { Listing, Review } from "./types";
import { places } from "./data/places";
import { sampleListings } from "./data/sample-listings";
import { read, storeVersion } from "./store";

// The single read path for listings. Today it merges static data with records
// approved through the admin queue; with a database configured, replace the
// body of `allListings` with a query (see supabase/schema.sql).

// Off by default: the site shows only real places and researched businesses.
// Set INCLUDE_SAMPLE_DATA=true locally to demo the sample listings again.
export const includeSampleData = process.env.INCLUDE_SAMPLE_DATA === "true";

let memo: { v: string; rows: Listing[] } | null = null;

export function allListings(): Listing[] {
  const v = storeVersion();
  if (memo && memo.v === v) return memo.rows;
  const approved = read<Listing>("listings");
  const overrides = read<{ id: string; patch: Partial<Listing> }>("overrides");
  const base = [...places, ...(includeSampleData ? sampleListings : []), ...approved];
  const byId = new Map(base.map((l) => [l.id, l]));
  for (const o of overrides) {
    const l = byId.get(o.id);
    if (l) byId.set(o.id, { ...l, ...o.patch });
  }
  const rows = [...byId.values()];
  memo = { v, rows };
  return rows;
}

export function listingBySlug(slug: string): Listing | undefined {
  return allListings().find((l) => l.slug === slug);
}

export function listingById(id: string): Listing | undefined {
  return allListings().find((l) => l.id === id);
}

export function approvedReviews(listingId: string): Review[] {
  return read<Review>("reviews")
    .filter((r) => r.listingId === listingId && r.status === "approved")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Rating shown on a listing: stored aggregate blended with approved reviews. */
export function displayRating(l: Listing): { rating?: number; count: number } {
  const reviews = approvedReviews(l.id);
  const baseCount = l.reviewCount ?? 0;
  const baseSum = (l.rating ?? 0) * baseCount;
  const count = baseCount + reviews.length;
  if (!count) return { count: 0 };
  const sum = baseSum + reviews.reduce((s, r) => s + r.rating, 0);
  return { rating: Math.round((sum / count) * 10) / 10, count };
}

export function islandOf(l: Listing) {
  return l.locations[0]?.islandId;
}
