import { NextResponse, type NextRequest } from "next/server";
import { runSearch } from "@/lib/search/service";
import { loadStore } from "@/lib/store";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import type { SortKey } from "@/lib/search/engine";

// Public JSON search API: GET /api/search?q=conch+salad&island=exuma
export async function GET(req: NextRequest) {
  if (!rateLimit(`search:${clientKey(req.headers)}`, 60, 60_000)) return NextResponse.json({ error: "Too many searches. Try again in a minute." }, { status: 429 });
  await loadStore();
  const p = req.nextUrl.searchParams;
  const num = (k: string) => (p.get(k) ? Number(p.get(k)) : undefined);
  const lat = num("lat");
  const lng = num("lng");
  const res = runSearch(p.get("q") ?? "", {
    island: p.get("island") ?? undefined,
    category: p.get("category") ?? undefined,
    priceMax: num("price"),
    minRating: num("rating"),
    openNow: p.get("open") === "1",
    kind: (p.get("kind") as "business" | "place" | "service" | null) ?? undefined,
    sort: (p.get("sort") as SortKey | null) ?? undefined,
    page: num("page"),
    audience: req.cookies.get("bs_audience")?.value === "local" ? "local" : "visitor",
    user: lat !== undefined && lng !== undefined && Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : undefined,
  });
  return NextResponse.json(res, { headers: { "Cache-Control": "no-store" } });
}
