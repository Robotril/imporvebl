import type { MetadataRoute } from "next";
import { allListings } from "@/lib/repository";
import { loadStore } from "@/lib/store";
import { islands } from "@/lib/data/islands";
import { guides } from "@/lib/data/guides";
import { siteUrl } from "@/lib/format";

export const dynamic = "force-dynamic";

// Sample listings are excluded: they are demonstration data.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await loadStore();
  const base = siteUrl();
  const fixed = ["", "/islands", "/businesses", "/events", "/deals", "/list-your-business", "/about"].map((p) => ({ url: `${base}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 }));
  return [
    ...fixed,
    ...islands.map((i) => ({ url: `${base}/islands/${i.id}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...guides.map((g) => ({ url: `${base}/guides/${g.slug}`, lastModified: g.updatedAt, priority: 0.6 })),
    ...allListings()
      .filter((l) => l.verification !== "sample")
      .map((l) => ({ url: `${base}/business/${l.slug}`, lastModified: l.updatedAt, priority: 0.6 })),
  ];
}
