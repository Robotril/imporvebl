import Image from "next/image";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import SearchBox from "@/components/SearchBox";
import AudienceToggle from "@/components/AudienceToggle";
import IslandIndex from "@/components/IslandIndex";
import Tide from "@/components/Tide";
import SonarChart from "@/components/SonarChart";
import BahamasMap from "@/components/BahamasMap";
import Ticker from "@/components/Ticker";
import CountUp from "@/components/CountUp";
import { InitialTile, SponsoredLabel, Stars, TrustBadge } from "@/components/ui";
import { getAudience } from "@/lib/session";
import { loadStoreWithLogs } from "@/lib/store";
import { homeData } from "@/lib/home";
import { homeCategories, categories, categoryById } from "@/lib/data/categories";
import { featuredIslandIds, islandById, islands } from "@/lib/data/islands";
import { photos, islandPhoto } from "@/lib/data/photos";
import { categoryName, placeLine, searchHref } from "@/lib/format";
import type { CategoryGroup } from "@/lib/types";

export const dynamic = "force-dynamic";

const MONTHS = ["", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];


const GROUPS: { id: CategoryGroup; label: string }[] = [
  { id: "food", label: "Food & drink" },
  { id: "stay", label: "Places to stay" },
  { id: "activities", label: "Tours & activities" },
  { id: "transport", label: "Getting around" },
  { id: "shopping", label: "Shopping & supplies" },
  { id: "health", label: "Health" },
  { id: "home", label: "Home & construction" },
  { id: "auto", label: "Cars & mechanics" },
  { id: "professional", label: "Professional services" },
  { id: "government", label: "Government & utilities" },
];

const EXPERIENCES = [
  { key: "exp-pigs", title: "Swim with the pigs of Big Major Cay", q: "swimming pigs tour", island: "exuma" },
  { key: "exp-bluehole", title: "Look down into a blue hole", q: "blue hole", island: "" },
  { key: "exp-pinksand", title: "Walk three miles of pink sand", q: "pink sand beach", island: "eleuthera-harbour-island" },
  { key: "exp-sunset", title: "Watch the sun go down from a quiet cay", q: "sunset cruise", island: "exuma" },
];

const WORD_TILES: [string, string][] = [
  ["#0b2131", "#eef3f1"],
  ["#46e0cf", "#020c15"],
  ["#12304a", "#eef3f1"],
  ["#ffcb5c", "#020c15"],
];

export default async function Home() {
  await loadStoreWithLogs();
  const audience = await getAudience();
  const d = homeData(audience);
  const visiting = audience === "visitor";

  return (
    <>
      <SiteHeader tone="dark" />
      <main id="main">
        {/* ── Hero ───────────────────────────────────────────── */}
        <section className="contours relative overflow-hidden bg-ocean text-ink">
          {/* The night chart sits behind the search like a radar screen; the search is the event. */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 flex justify-center opacity-35 md:top-[-4%] md:opacity-55">
            <div className="w-[min(1250px,150vw)] shrink-0">
              <SonarChart counts={d.countByIsland} decorative />
            </div>
          </div>
          <div aria-hidden className="hero-scrim pointer-events-none absolute inset-0" />

          <div className="frame relative z-10 flex min-h-[calc(100svh-72px-140px)] flex-col items-center justify-center pb-14 pt-12 text-center">
            <div data-reveal style={{ ["--i" as string]: 0 }}>
              <AudienceToggle value={audience} />
            </div>
            <h1 data-reveal style={{ ["--i" as string]: 1 }} className="mt-7 text-[clamp(2.3rem,1rem+3.6vw,4.2rem)] leading-[0.98] tracking-[-0.045em]">
              {["Everything", "in", "The\u00a0Bahamas."].map((w, i) => (
                <span key={w} className="word-rise" style={{ ["--w" as string]: i }}>
                  {w}&nbsp;
                </span>
              ))}
              <br />
              {["Find", "it", "here."].map((w, i) => (
                <span key={w} className="word-rise" style={{ ["--w" as string]: i + 3 }}>
                  {w}
                  {i < 2 ? "\u00a0" : ""}
                </span>
              ))}
            </h1>
            <p data-reveal style={{ ["--i" as string]: 2 }} className="mt-5 max-w-[52ch] text-[clamp(17px,1.4vw,20px)] text-ink/85">
              Discover businesses, restaurants, services, experiences, and places across every island.
            </p>

            <div data-reveal style={{ ["--i" as string]: 3 }} className="search-console mt-9 w-full max-w-[900px] text-left">
              <SearchBox size="xl" examples={d.searches.slice(0, 8)} />
            </div>

            <ul data-reveal style={{ ["--i" as string]: 4 }} className="mt-5 flex max-w-[900px] flex-wrap justify-center gap-2" aria-label="Popular searches">
              {d.searches.slice(0, 6).map((q) => (
                <li key={q}>
                  <Link href={searchHref(q)} className="inline-flex min-h-[38px] items-center bg-ocean-2/80 px-3.5 text-[15px] text-ink transition-colors duration-150 hover:bg-bank hover:text-ocean">
                    {q}
                  </Link>
                </li>
              ))}
            </ul>

            <dl data-reveal style={{ ["--i" as string]: 5 }} className="mt-9 flex flex-wrap items-baseline justify-center gap-x-8 gap-y-2 text-[15px] text-muted">
              {[
                [d.total, "places & businesses"],
                [16, "island groups"],
                [d.categoriesCount, "kinds of business"],
              ].map(([n, label]) => (
                <div key={label as string} className="flex items-baseline gap-2">
                  <dt className="sr-only">{label}</dt>
                  <dd className="flex items-baseline gap-2">
                    <CountUp value={n as number} className="text-[24px] font-semibold tracking-[-0.03em] text-bank-2" />
                    <span>{label}</span>
                  </dd>
                </div>
              ))}
              <div>
                <Link href="/islands" className="link text-ink">
                  Explore the chart
                </Link>
              </div>
            </dl>
          </div>

          {/* Category tabs: eight front doors, folder-style */}
          <nav aria-label="Popular categories" className="frame relative z-10">
            <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-8">
              {homeCategories.map((c, i) => (
                <li key={c.id}>
                  <Link
                    href={searchHref(c.q)}
                    className="key group flex h-[92px] flex-col justify-between px-4 py-3 text-ink"
                  >
                    <span className="text-[17px] font-semibold leading-tight tracking-[-0.02em]">{c.label}</span>
                    <span className="flex items-center justify-between text-small tabular">
                      {d.countByCategory.get(c.id) ?? 0} listed
                      <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-1">→</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <Tide />
        </section>

        {/* ── 1. Popular right now ───────────────────────────── */}
        <section className="frame py-28 md:py-36" aria-labelledby="popular-h">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 id="popular-h" data-reveal className="text-head">
                Popular right now
              </h2>
              <p data-reveal style={{ ["--i" as string]: 1 }} className="mt-5 max-w-md text-[18px]">
                {visiting ? "What visitors are searching for this week, and the places that answer best." : "What residents are searching for this week, and who answers best."}
              </p>
              <ul className="mt-8 space-y-3" data-reveal style={{ ["--i" as string]: 2 }}>
                {d.searches.slice(0, 7).map((q) => (
                  <li key={q} className="flex items-baseline gap-3">
                    <span className="bank-bullet text-bank" aria-hidden />
                    <Link href={searchHref(q)} className="text-[19px] font-medium hover:text-bank-ink">
                      {q}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <ul className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:col-span-8">
              {d.popular.map((l, i) => {
                const r = d.rating(l);
                return (
                  <li key={l.id} data-reveal style={{ ["--i" as string]: i }}>
                    <Link href={`/business/${l.slug}`} className="card-hover group block">
                      <div className="relative aspect-[4/3] overflow-hidden bank-sm">
                        {l.photo ? (
                          <Image src={l.photo} alt="" fill sizes="(min-width:1024px) 30vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                        ) : (
                          // No photo of this business: show where it is instead, on a dark map of its island.
                          <div className="flex h-full items-center bg-ocean-2 transition-transform duration-500 group-hover:scale-[1.03]">
                            <BahamasMap tone="dark" focusIsland={l.locations[0]?.islandId} pins={l.locations.slice(0, 1).map((x) => ({ id: l.id, lat: x.lat, lng: x.lng, label: l.name }))} label={`Location of ${l.name}`} />
                          </div>
                        )}
                      </div>
                      <div className="mt-4 flex items-center gap-3">
                        <TrustBadge l={l} />
                      </div>
                      <h3 className="mt-1.5 text-[24px] tracking-[-0.03em] group-hover:text-bank-ink">{l.name}</h3>
                      <p className="mt-1 text-[16px] text-muted">
                        {categoryName(l.categoryId)} · {placeLine(l)}
                      </p>
                      <div className="mt-1.5">
                        <Stars rating={r.rating} count={r.count} sample={l.verification === "sample"} />
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <Ticker items={d.searches.slice(0, 10)} />

        {/* ── 2. Discover the islands ────────────────────────── */}
        <section className="bg-ocean py-28 text-ink md:py-36" aria-labelledby="islands-h">
          <div className="frame">
            <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <h2 id="islands-h" data-reveal className="text-head">
                Discover the islands
              </h2>
              <Link href="/islands" className="link text-[17px] font-medium text-bank-2" data-reveal>
                All 16 island groups and the map
              </Link>
            </div>
            <IslandIndex
              rows={featuredIslandIds.map((id) => {
                const i = islandById.get(id)!;
                const p = islandPhoto(id);
                return { id, name: i.name, character: i.character, count: d.countByIsland.get(id) ?? 0, photo: p ? { src: p.src, alt: p.alt, position: p.position } : undefined };
              })}
            />
          </div>
        </section>

        {/* ── 3. Explore local businesses ────────────────────── */}
        <section className="frame py-28 md:py-36" aria-labelledby="local-h">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 id="local-h" data-reveal className="text-head">
                Explore local businesses
              </h2>
              <p data-reveal style={{ ["--i" as string]: 1 }} className="mt-5 max-w-md text-[18px]">
                {categories.length} kinds of business, from conch stands to construction companies. A family business with no website is listed the same way as a resort.
              </p>
              <div data-reveal style={{ ["--i" as string]: 2 }} className="mt-8 flex flex-wrap gap-3">
                <Link href="/businesses" className="btn btn-dark">
                  Browse every category
                </Link>
                <Link href="/list-your-business" className="btn btn-quiet">
                  Add a business
                </Link>
              </div>
            </div>
            <div className="space-y-1.5 lg:col-span-7">
              {GROUPS.map((g, gi) => {
                const cats = categories.filter((c) => c.group === g.id);
                const n = cats.reduce((s, c) => s + (d.countByCategory.get(c.id) ?? 0), 0);
                return (
                  <details key={g.id} className="group bg-sand-2 open:bg-sand-2" open={gi === (visiting ? 0 : 6)} data-reveal style={{ ["--i" as string]: gi % 5 }}>
                    <summary className="flex min-h-[60px] cursor-pointer list-none items-center justify-between px-5 text-[18px] font-medium [&::-webkit-details-marker]:hidden">
                      <span>{g.label}</span>
                      <span className="flex items-center gap-4">
                        <span className="text-small text-muted tabular">{n} listings</span>
                        <span aria-hidden className="text-[22px] transition-transform duration-200 group-open:rotate-45">+</span>
                      </span>
                    </summary>
                    <ul className="grid gap-x-6 px-5 pb-5 sm:grid-cols-2">
                      {cats.map((c) => (
                        <li key={c.id}>
                          <Link href={searchHref(c.plural.toLowerCase())} className="flex items-baseline justify-between gap-4 py-2 text-[16px] hover:text-bank-ink">
                            <span>{c.plural}</span>
                            <span className="text-small text-muted tabular">{d.countByCategory.get(c.id) ?? 0}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </details>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── 4. Experiences worth discovering ───────────────── */}
        <section className="bg-sand-2 py-28 md:py-36" aria-labelledby="exp-h">
          <div className="frame">
            <h2 id="exp-h" data-reveal className="mb-12 text-head">
              Experiences worth discovering
            </h2>
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
              {EXPERIENCES.map((e, i) => {
                const p = photos[e.key];
                return (
                  <Link key={e.key} href={searchHref(e.q, { island: e.island || undefined })} className="group block" data-reveal style={{ ["--i" as string]: i }}>
                    <div className={`relative overflow-hidden bg-bank bank ${i % 2 ? "aspect-[4/5] lg:mt-16" : "aspect-[4/5]"}`}>
                      {p && <Image src={p.src} alt={p.alt} fill sizes="(min-width:1024px) 24vw, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />}
                    </div>
                    <h3 className="mt-5 text-[24px] leading-tight tracking-[-0.03em] group-hover:text-bank-ink">{e.title}</h3>
                    <p className="mt-1 text-[16px] text-muted">{e.island ? islandById.get(e.island)!.name : "Long Island, Andros & Eleuthera"}</p>
                    {p && <p className="mt-1 text-small text-muted">Photo: {p.credit}</p>}
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── 5. Upcoming events ─────────────────────────────── */}
        <section className="frame py-28 md:py-36" aria-labelledby="events-h">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 id="events-h" data-reveal className="text-head">
                Upcoming events
              </h2>
              <p data-reveal style={{ ["--i" as string]: 1 }} className="mt-5 max-w-sm text-[18px]">
                The festivals and regattas the islands plan their year around. Dates move each year, so we show the usual timing.
              </p>
              <Link href="/events" className="link mt-6 hidden text-[17px] font-medium lg:inline-block" data-reveal>
                All events
              </Link>
            </div>
            <ol className="lg:col-span-8">
              {d.upcoming.map((e, i) => (
                <li key={e.id} data-reveal style={{ ["--i" as string]: i }} className={`grid grid-cols-[72px_1fr] gap-5 py-6 sm:grid-cols-[120px_1fr_auto] ${i % 2 ? "" : "bg-sand-2 px-4 sm:px-6"} ${i % 2 ? "px-4 sm:px-6" : ""}`}>
                  <span className="text-[34px] font-semibold leading-none tracking-[-0.04em] sm:text-[44px]">{MONTHS[e.month]}</span>
                  <div>
                    <h3 className="text-[22px] tracking-[-0.025em]">{e.name}</h3>
                    <p className="mt-1 max-w-[62ch] text-[16px]">{e.description}</p>
                    <p className="mt-2 text-small text-muted">
                      {e.when} · {e.settlement}, {islandById.get(e.islandId)!.short}
                    </p>
                  </div>
                  <Link href={`/islands/${e.islandId}`} className="link hidden self-start text-[15px] sm:block">
                    {islandById.get(e.islandId)!.short}
                  </Link>
                </li>
              ))}
            </ol>
            <Link href="/events" className="link text-[17px] font-medium lg:hidden">
              All events
            </Link>
          </div>
        </section>

        {/* ── 6. Featured businesses (paid, labelled) ────────── */}
        <section className="bg-gold-2 py-28 md:py-32" aria-labelledby="featured-h">
          <div className="frame">
            <div className="mb-12 grid gap-4 lg:grid-cols-12 lg:items-end">
              <h2 id="featured-h" data-reveal className="text-head lg:col-span-7">
                Featured businesses
              </h2>
              <p data-reveal className="text-[16px] lg:col-span-5">
                These businesses pay to be featured here. Featured placements are always labelled and never change the order of normal search results. <Link href="/about#sponsored" className="link">How it works</Link>
              </p>
            </div>
            <div className="grid gap-8 md:grid-cols-3">
              {d.featured.map((l, i) => (
                <Link key={l.id} href={`/business/${l.slug}`} className="group block bg-paper p-6 lift bank-sm" data-reveal style={{ ["--i" as string]: i }}>
                  <div className="flex flex-wrap items-center gap-2">
                    <SponsoredLabel tier={l.tier} />
                    <TrustBadge l={l} />
                  </div>
                  <h3 className="mt-5 text-[26px] leading-tight tracking-[-0.03em] group-hover:text-bank-ink">{l.name}</h3>
                  <p className="mt-1 text-[16px] text-muted">
                    {categoryName(l.categoryId)} · {placeLine(l)}
                  </p>
                  <p className="mt-4 text-[16px]">{l.description}</p>
                  {l.offer && <p className="mt-4 bg-gold-2 px-3 py-2 text-[15px] font-medium">{l.offer}</p>}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ── 7. Hidden gems ──────────────────────────────────── */}
        <section className="frame py-28 md:py-36" aria-labelledby="gems-h">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 id="gems-h" data-reveal className="text-head">
                Hidden gems
              </h2>
              <p data-reveal style={{ ["--i" as string]: 1 }} className="mt-5 max-w-md text-[18px]">
                Small places with excellent reviews and almost no marketing. Ranked on what people say, never on what anyone pays.
              </p>
            </div>
            <ul className="lg:col-span-7">
              {d.gems.map((l, i) => {
                const r = d.rating(l);
                return (
                  <li key={l.id} data-reveal style={{ ["--i" as string]: i }}>
                    <Link href={`/business/${l.slug}`} className="group grid grid-cols-[56px_1fr] items-center gap-5 py-4 sm:grid-cols-[64px_1fr_auto]">
                      <InitialTile l={l} className="aspect-square w-full text-[16px] bank-sm" />
                      <div className="min-w-0">
                        <h3 className="truncate text-[21px] tracking-[-0.02em] group-hover:text-bank-ink">{l.name}</h3>
                        <p className="text-[15px] text-muted">
                          {categoryName(l.categoryId)} · {placeLine(l)}
                        </p>
                      </div>
                      <div className="col-start-2 sm:col-start-3">
                        <Stars rating={r.rating} count={r.count} sample={l.verification === "sample"} />
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* ── 8. Popular searches: a wall of words ─────────────── */}
        <section className="px-2 pb-2" aria-labelledby="searches-h">
          <ul className="grid grid-cols-2 gap-1.5 md:grid-cols-4">
            <li className="flex aspect-square flex-col justify-end bg-ocean p-5 text-ink md:p-8">
              <h2 id="searches-h" className="text-[clamp(30px,4vw,64px)] leading-[0.95]">
                Popular searches
              </h2>
            </li>
            {d.searches.slice(0, 7).map((q, i) => {
              const [bg, fg] = WORD_TILES[(i + 1) % WORD_TILES.length];
              return (
                <li key={q}>
                  <Link href={searchHref(q)} className="group flex aspect-square flex-col justify-between p-5 transition-[filter] duration-200 hover:brightness-95 md:p-8" style={{ background: bg, color: fg }} data-reveal>
                    <span className="bank-bullet text-[28px] transition-transform duration-300 group-hover:rotate-90" aria-hidden />
                    <span className="text-[clamp(20px,2.2vw,34px)] font-semibold leading-[1.05] tracking-[-0.035em]">{q}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        {/* ── Close: the action tile ───────────────────────────── */}
        <section className="pb-20 pt-28 md:pt-36 lg:pb-0" aria-labelledby="cta-h">
          <div className="grid grid-cols-2 gap-2 md:grid-cols-12">
            <div className="col-span-2 order-1 flex min-h-[300px] flex-col justify-center bg-bank p-8 text-ocean md:col-span-8 md:col-start-3 md:min-h-[380px] md:p-12 bank">
              <h2 id="cta-h" className="text-[clamp(30px,3.4vw,52px)] leading-[1]">
                Is your business here?
              </h2>
              <p className="mt-4 max-w-xl text-[18px]">A free listing takes five minutes and needs no website. Paid plans add photos, offers and a labelled featured placement.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/list-your-business" className="btn btn-dark">
                  List your business, free
                </Link>
                <Link href="/list-your-business#plans" className="btn bg-ocean text-ink hover:bg-ocean-2">
                  See Featured and Premium
                </Link>
              </div>
            </div>
            <div className="order-2 h-[120px] bg-ocean md:order-first md:col-span-2 md:h-auto" aria-hidden />
            <div className="relative order-3 h-[120px] overflow-hidden bg-glow md:col-span-2 md:h-auto" aria-hidden>
              {photos["cta"] && <Image src={photos["cta"].src} alt="" fill sizes="20vw" className="object-cover" />}
            </div>
          </div>
        </section>
        <p className="sr-only">
          {d.total} listings across {islands.length} island groups and {categoryById.size} categories.
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
