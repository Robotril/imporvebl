import type { Listing } from "./types";
import { islandById } from "./data/islands";
import { categoryById } from "./data/categories";

export const priceLabel = (p?: number) => (p ? "$".repeat(p) : undefined);

export const islandName = (id?: string) => (id ? islandById.get(id)?.name : undefined);
export const islandShort = (id?: string) => (id ? islandById.get(id)?.short : undefined);
export const categoryName = (id: string) => categoryById.get(id)?.name ?? id;
export const categoryPlural = (id: string) => categoryById.get(id)?.plural ?? id;

export function placeLine(l: Listing): string {
  const loc = l.locations[0];
  if (!loc) return "";
  const isl = islandById.get(loc.islandId);
  if (l.servesIslands?.includes("*")) return "Serves all islands";
  return [loc.settlement, isl && isl.short !== loc.settlement ? isl.short : undefined].filter(Boolean).join(", ");
}

export function searchHref(q: string, extra: Record<string, string | undefined> = {}) {
  const p = new URLSearchParams();
  if (q) p.set("q", q);
  for (const [k, v] of Object.entries(extra)) if (v) p.set(k, v);
  return `/search?${p.toString()}`;
}

export function telHref(phone: string) {
  return `tel:+1${phone.replace(/\D/g, "")}`;
}

export const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function siteUrl() {
  // Netlify sets URL to the site's current primary address, so a rename is picked up automatically.
  return process.env.URL || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
}
