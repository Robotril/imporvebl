import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import SearchBox from "@/components/SearchBox";
import ResultCard from "@/components/ResultCard";
import MapPanel from "@/components/MapPanel";
import FilterForm from "@/components/FilterForm";
import ResponsiveDetails from "@/components/ResponsiveDetails";
import { Notice } from "@/components/ui";
import { runSearch } from "@/lib/search/service";
import type { SortKey } from "@/lib/search/engine";
import { getAudience } from "@/lib/session";
import { loadStore } from "@/lib/store";
import { displayRating } from "@/lib/repository";
import { islandById, islands } from "@/lib/data/islands";
import { categoryById } from "@/lib/data/categories";
import { searchHref } from "@/lib/format";

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export async function generateMetadata({ searchParams }: { searchParams: Promise<SP> }): Promise<Metadata> {
  const sp = await searchParams;
  const q = one(sp.q);
  const isl = islandById.get(one(sp.island));
  const title = q ? `${q}${isl ? ` in ${isl.name}` : ""}` : isl ? `Search ${isl.name}` : "Search";
  // Search result pages are useful to people but thin for search engines: don't index them.
  return { title, robots: { index: false, follow: true } };
}

export const dynamic = "force-dynamic";

export default async function SearchPage({ searchParams }: { searchParams: Promise<SP> }) {
  await loadStore();
  const sp = await searchParams;
  const q = one(sp.q);
  const audience = await getAudience();
  const num = (k: string) => (one(sp[k]) ? Number(one(sp[k])) : undefined);
  const lat = num("lat");
  const lng = num("lng");
  const user = lat !== undefined && lng !== undefined && Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : undefined;
  const filters = {
    island: one(sp.island) || undefined,
    category: one(sp.category) || undefined,
    priceMax: num("price"),
    minRating: num("rating"),
    openNow: one(sp.open) === "1",
    kind: (one(sp.kind) || undefined) as "business" | "place" | "service" | undefined,
    verifiedOnly: one(sp.verified) === "1",
    amenities: ([] as string[]).concat(sp.amenity ?? []).filter(Boolean),
    sort: (one(sp.sort) || undefined) as SortKey | undefined,
  };
  const page = Math.max(1, num("page") ?? 1);
  const res = runSearch(q, { ...filters, audience, user, page, noCorrect: one(sp.exact) === "1" });
  const hasAny = res.total > 0 || res.related.length > 0;

  const keep = (over: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) for (const x of ([] as string[]).concat(v ?? [])) if (x) p.append(k, x);
    for (const [k, v] of Object.entries(over)) {
      p.delete(k);
      if (v) p.set(k, v);
    }
    return `/search?${p}`;
  };

  const pins = [...res.sponsored, ...res.results, ...res.related.flatMap((g) => g.items)]
    .filter((r, i, a) => a.findIndex((x) => x.listing.id === r.listing.id) === i)
    .flatMap((r) => r.listing.locations.slice(0, 1).map((loc) => ({ id: r.listing.id, lat: loc.lat, lng: loc.lng, label: r.listing.name, href: `/business/${r.listing.slug}`, sponsored: res.sponsored.some((s) => s.listing.id === r.listing.id) })));
  const pages = Math.ceil(res.total / res.pageSize);
  const heading = q ? (res.corrected ? res.corrected.replace(/^./, (c) => c.toUpperCase()) : q) : filters.category ? categoryById.get(filters.category)?.plural : res.understanding.island ? `Everything in ${res.understanding.island.name}` : "Search";

  return (
    <>
      <SiteHeader />
      <main id="main">
        <div className="sticky top-0 z-20 bg-sand pb-4 pt-2">
          <div className="frame">
            <Suspense>
              <SearchBox defaultQuery={q} defaultIsland={filters.island ?? res.understanding.island?.id ?? ""} size="md" tone="light" />
            </Suspense>
          </div>
        </div>

        <div className="frame pb-24 pt-6">
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Filters */}
            <aside className="lg:col-span-3" aria-label="Filters">
              <ResponsiveDetails summary="Filters and sort">
                <Suspense>
                  <FilterForm className="space-y-5">
                    <input type="hidden" name="q" value={q} />
                    {user && (
                      <>
                        <input type="hidden" name="lat" value={user.lat} />
                        <input type="hidden" name="lng" value={user.lng} />
                      </>
                    )}
                    <div>
                      <label className="lbl" htmlFor="f-island">Island</label>
                      <select id="f-island" name="island" defaultValue={filters.island ?? res.understanding.island?.id ?? ""} className="field">
                        <option value="">All islands</option>
                        {islands.map((i) => (
                          <option key={i.id} value={i.id}>
                            {i.name}
                            {res.facets.islands.find((f) => f.id === i.id)?.count ? ` (${res.facets.islands.find((f) => f.id === i.id)!.count})` : ""}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="lbl" htmlFor="f-cat">Category</label>
                      <select id="f-cat" name="category" defaultValue={filters.category ?? ""} className="field">
                        <option value="">Any category</option>
                        {res.facets.categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} ({c.count})
                          </option>
                        ))}
                        {filters.category && !res.facets.categories.some((c) => c.id === filters.category) && <option value={filters.category}>{categoryById.get(filters.category)?.plural}</option>}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="lbl" htmlFor="f-price">Price</label>
                        <select id="f-price" name="price" defaultValue={filters.priceMax?.toString() ?? ""} className="field">
                          <option value="">Any</option>
                          <option value="1">$</option>
                          <option value="2">$$ or less</option>
                          <option value="3">$$$ or less</option>
                        </select>
                      </div>
                      <div>
                        <label className="lbl" htmlFor="f-rating">Rating</label>
                        <select id="f-rating" name="rating" defaultValue={filters.minRating?.toString() ?? ""} className="field">
                          <option value="">Any</option>
                          <option value="4">4.0 and up</option>
                          <option value="4.5">4.5 and up</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="lbl" htmlFor="f-kind">Type</label>
                      <select id="f-kind" name="kind" defaultValue={filters.kind ?? ""} className="field">
                        <option value="">Businesses, places and services</option>
                        <option value="business">Businesses</option>
                        <option value="place">Beaches, parks and landmarks</option>
                        <option value="service">Public services</option>
                      </select>
                    </div>
                    <fieldset className="space-y-2.5">
                      <legend className="lbl">Show only</legend>
                      <label className="flex min-h-[32px] items-center gap-3 text-[16px]">
                        <input type="checkbox" name="open" value="1" defaultChecked={filters.openNow} className="h-5 w-5 accent-ocean" /> Open now <span className="text-small text-muted">(verified hours)</span>
                      </label>
                      <label className="flex min-h-[32px] items-center gap-3 text-[16px]">
                        <input type="checkbox" name="verified" value="1" defaultChecked={filters.verifiedOnly} className="h-5 w-5 accent-ocean" /> Verified or public information
                      </label>
                      {res.facets.amenities.slice(0, 8).map((a) => (
                        <label key={a} className="flex min-h-[32px] items-center gap-3 text-[16px]">
                          <input type="checkbox" name="amenity" value={a} defaultChecked={filters.amenities.includes(a)} className="h-5 w-5 accent-ocean" /> {a}
                        </label>
                      ))}
                    </fieldset>
                    <div>
                      <label className="lbl" htmlFor="f-sort">Sort by</label>
                      <select id="f-sort" name="sort" defaultValue={filters.sort ?? ""} className="field">
                        <option value="">Best match</option>
                        <option value="rating">Highest rated</option>
                        {user && <option value="distance">Nearest first</option>}
                        <option value="name">Name A–Z</option>
                      </select>
                    </div>
                  </FilterForm>
                </Suspense>
              </ResponsiveDetails>
            </aside>

            {/* Results */}
            <section className="min-w-0 lg:col-span-6" aria-labelledby="results-h">
              <h1 id="results-h" className="text-[clamp(30px,3.2vw,48px)] leading-[1.02]">
                {heading}
              </h1>
              <p className="mt-3 text-[16px] text-muted" aria-live="polite">
                {res.total > 0 ? `${res.total} ${res.total === 1 ? "result" : "results"}` : hasAny ? "No exact matches" : "No matches yet"}
                {res.understanding.island ? ` in ${res.understanding.island.name}` : ""} · {res.tookMs} ms
              </p>

              {(res.understanding.categories.length > 0 || res.understanding.island || res.understanding.attributes.length > 0) && (
                <div className="mt-4 flex flex-wrap items-center gap-2 text-[15px]">
                  <span className="text-muted">We read this as</span>
                  {res.understanding.categories.slice(0, 3).map((c) => (
                    <span key={c.id} className="bg-sand-2 px-2.5 py-1">{c.name}</span>
                  ))}
                  {res.understanding.island && (
                    <Link href={keep({ island: undefined, q: q })} className="bg-sand-2 px-2.5 py-1 hover:bg-sand-3" title="Search all islands">
                      {res.understanding.settlement ? `${res.understanding.settlement}, ` : ""}
                      {res.understanding.island.name} <span aria-hidden>×</span>
                      <span className="sr-only">remove island</span>
                    </Link>
                  )}
                  {res.understanding.attributes.map((a) => (
                    <span key={a.key} className="bg-bank-2 px-2.5 py-1">{a.label}</span>
                  ))}
                </div>
              )}

              {res.corrected && (
                <p className="mt-4 text-[17px]">
                  Showing results for <strong className="font-semibold">{res.corrected}</strong>.{" "}
                  <Link href={keep({ exact: "1" })} className="link text-muted">
                    Search instead for “{q}”
                  </Link>
                </p>
              )}

              {res.understanding.attributes.some((a) => a.key === "nearMe") && !user && (
                <div className="mt-4">
                  <Notice>
                    “Near me” works best with your location. Use the <strong className="font-semibold">Use my location</strong> button, or choose an island.
                  </Notice>
                </div>
              )}

              {res.notices.map((n) => (
                <div key={n} className="mt-4">
                  <Notice tone="warn">{n}</Notice>
                </div>
              ))}

              {res.sponsored.length > 0 && (
                <div className="mt-8" aria-label="Sponsored results">
                  <p className="mb-1 text-small text-muted">
                    Sponsored · paid placements, shown separately from results. <Link href="/about#sponsored" className="link">Why am I seeing this?</Link>
                  </p>
                  {res.sponsored.map((r) => (
                    <ResultCard key={r.listing.id} l={r.listing} open={r.open} distanceKm={r.distanceKm} sponsored rating={displayRating(r.listing)} />
                  ))}
                </div>
              )}

              {res.results.length > 0 && (
                <div className="mt-6">
                  {res.results.map((r) => (
                    <ResultCard key={r.listing.id} l={r.listing} open={r.open} distanceKm={r.distanceKm} why={r.why} rating={displayRating(r.listing)} />
                  ))}
                </div>
              )}

              {pages > 1 && (
                <nav aria-label="Pages" className="mt-8 flex items-center gap-2">
                  {page > 1 && <Link className="btn btn-quiet" href={keep({ page: String(page - 1) })}>Previous</Link>}
                  <span className="px-3 text-[15px] text-muted tabular">Page {page} of {pages}</span>
                  {page < pages && <Link className="btn btn-quiet" href={keep({ page: String(page + 1) })}>Next</Link>}
                </nav>
              )}

              {res.related.map((g) => (
                <div key={g.title} className="mt-12">
                  <h2 className="text-[26px] tracking-[-0.03em]">{g.title}</h2>
                  <p className="mt-1 text-[16px] text-muted">{g.reason}</p>
                  <div className="mt-2">
                    {g.items.map((r) => (
                      <ResultCard key={r.listing.id} l={r.listing} open={r.open} distanceKm={r.distanceKm} rating={displayRating(r.listing)} />
                    ))}
                  </div>
                  {g.island && (
                    <Link href={searchHref(g.q, { island: g.island })} className="link text-[16px] font-medium">
                      See all on {islandById.get(g.island)!.short}
                    </Link>
                  )}
                </div>
              ))}

              {res.guides.length > 0 && (
                <div className="mt-14">
                  <h2 className="text-[26px] tracking-[-0.03em]">{res.total === 0 && !res.related.length ? "Helpful information" : "Guides for this search"}</h2>
                  <ul className="mt-4 space-y-3">
                    {res.guides.map((g) => (
                      <li key={g.id}>
                        <Link href={`/guides/${g.slug}`} className="group block bg-sand-2 p-5 transition-colors hover:bg-sand-3 bank-sm">
                          <h3 className="text-[20px] tracking-[-0.02em] group-hover:text-bank-ink">{g.title}</h3>
                          <p className="mt-1 text-[16px]">{g.summary}</p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {res.events.length > 0 && (
                <div className="mt-14">
                  <h2 className="text-[26px] tracking-[-0.03em]">Events</h2>
                  <ul className="mt-3">
                    {res.events.map((e) => (
                      <li key={e.id} className="py-3">
                        <p className="text-[18px] font-medium">{e.name}</p>
                        <p className="text-[15px] text-muted">
                          {e.when} · {e.settlement}, {islandById.get(e.islandId)!.short}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {!hasAny && res.guides.length === 0 && (
                <div className="mt-10 bg-sand-2 p-6 bank-sm">
                  <h2 className="text-[24px] tracking-[-0.03em]">Help us find it</h2>
                  <p className="mt-2 text-[16px]">
                    We log searches that come up empty so we know which businesses and islands to add next. If you know a business that fits, add it and we'll check it.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <Link href="/list-your-business" className="btn btn-dark">Suggest a business</Link>
                    <Link href="/ask" className="btn btn-quiet">Ask in plain words</Link>
                  </div>
                </div>
              )}

              {res.suggestions.length > 0 && (
                <div className="mt-14">
                  <h2 className="text-[22px] tracking-[-0.02em]">Related searches</h2>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {res.suggestions.map((s) => (
                      <li key={s.label}>
                        <Link href={searchHref(s.q, { island: s.island })} className="inline-flex min-h-[40px] items-center bg-sand-2 px-3 text-[15px] transition-colors hover:bg-sand-3">
                          {s.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            {/* Map */}
            <aside className="lg:col-span-3" aria-label="Map">
              {pins.length > 0 && (
                <details className="group lg:hidden">
                  <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between bg-sand-2 px-4 text-[17px] font-medium [&::-webkit-details-marker]:hidden">
                    Show map <span aria-hidden className="transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <div className="mt-3">
                    <MapPanel pins={pins} focusIsland={res.understanding.island?.id} />
                  </div>
                </details>
              )}
              {pins.length > 0 && (
                <div className="sticky top-28 hidden lg:block">
                  <MapPanel pins={pins} focusIsland={res.understanding.island?.id} />
                </div>
              )}
            </aside>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
