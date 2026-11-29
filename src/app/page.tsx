import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import SearchBox from "@/components/SearchBox";
import ListingImage from "@/components/ListingImage";
import { loadStoreWithLogs } from "@/lib/store";
import { homeData } from "@/lib/home";
import { categories } from "@/lib/data/categories";
import { islands } from "@/lib/data/islands";
import { categoryName, placeLine, searchHref } from "@/lib/format";

export const dynamic = "force-dynamic";

// The homepage is a search engine's homepage: the box first, nothing competing
// with it above the fold, and quiet ways in for people who'd rather browse.

const INTENTS = ["pharmacy", "conch salad", "plumber", "car rental", "dentist", "ferry", "boat tour exuma", "clinic eleuthera"];

const BROWSE = ["restaurants", "hotels", "tours", "healthcare", "pharmacies", "grocery", "car-rentals", "auto-repair", "plumbers", "electricians", "lawyers", "government"];

export default async function Home() {
  await loadStoreWithLogs();
  const d = homeData("visitor");
  const browse = BROWSE.map((id) => categories.find((c) => c.id === id)!).filter(Boolean);

  return (
    <>
      <SiteHeader />
      <main id="main">
        {/* ── The box ─────────────────────────────────────────── */}
        <section className="frame flex min-h-[calc(100svh-72px-96px)] flex-col items-center justify-center pb-16 pt-6 text-center md:min-h-[calc(100svh-72px-140px)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/potcake-mark.svg" alt="" width={120} height={120} className="h-[clamp(84px,9vw,128px)] w-auto" />
          <h1 className="mt-4 text-[clamp(3rem,1.6rem+4.6vw,5.75rem)] leading-none tracking-[-0.045em]">Potcake</h1>
          <p className="mt-3 text-[clamp(17px,1.3vw,21px)] font-medium uppercase tracking-[0.2em] text-muted">Fetch the islands.</p>
          <p className="mt-3 text-[clamp(16px,1.2vw,19px)] text-muted">Every business, place and service across The Bahamas. Local first.</p>

          <div className="mt-8 w-full max-w-[760px] text-left">
            <SearchBox size="xl" examples={INTENTS} />
          </div>

          <ul className="mt-5 flex max-w-[760px] flex-wrap justify-center gap-2" aria-label="Popular searches">
            {INTENTS.map((q) => (
              <li key={q}>
                <Link href={searchHref(q)} className="inline-flex min-h-[38px] items-center rounded-full border border-sand-3 px-4 text-[15px] transition-colors hover:border-bank-ink hover:text-bank-ink">
                  {q}
                </Link>
              </li>
            ))}
          </ul>

          <p className="mt-8 text-[15px] text-muted">
            {d.total.toLocaleString()} places across {islands.length} island groups ·{" "}
            <Link href="/list-your-business" className="link text-ink">
              List your business free
            </Link>
          </p>
        </section>

        {/* ── Browse ──────────────────────────────────────────── */}
        <section className="border-t border-sand-3 bg-sand-2 py-14 md:py-20" aria-labelledby="browse-h">
          <div className="frame">
            <div className="flex items-end justify-between gap-4">
              <h2 id="browse-h" className="text-[26px] font-semibold tracking-[-0.03em]">
                Browse
              </h2>
              <Link href="/businesses" className="link text-[15px]">
                All {categories.length} categories
              </Link>
            </div>
            <ul className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
              {browse.map((c) => (
                <li key={c.id}>
                  <Link href={searchHref(c.plural.toLowerCase())} className="group block overflow-hidden rounded-xl bg-paper shadow-[0_1px_0_rgb(0_0_0/0.04)] ring-1 ring-sand-3 transition hover:ring-bank-ink">
                    <ListingImage l={{ id: `cat-${c.id}`, name: c.plural, categoryId: c.id }} sizes="200px" className="aspect-[16/9]" />
                    <div className="flex items-baseline justify-between gap-2 px-3 py-2.5">
                      <span className="text-[15px] font-medium leading-tight group-hover:text-bank-ink">{c.plural}</span>
                      <span className="text-small text-muted tabular">{d.countByCategory.get(c.id) ?? 0}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>

            <h2 className="mt-12 text-[20px] font-semibold tracking-[-0.02em]">By island</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {islands.map((i) => (
                <li key={i.id}>
                  <Link href={`/islands/${i.id}`} className="inline-flex min-h-[38px] items-center gap-2 rounded-full bg-paper px-4 text-[15px] ring-1 ring-sand-3 hover:ring-bank-ink">
                    {i.short}
                    <span className="text-small text-muted tabular">{d.countByIsland.get(i.id) ?? 0}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Recently added ──────────────────────────────────── */}
        <section className="frame py-14 md:py-20" aria-labelledby="recent-h">
          <h2 id="recent-h" className="text-[26px] font-semibold tracking-[-0.03em]">
            Recently added
          </h2>
          <ul className="mt-6 grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {d.recent.map((l) => (
              <li key={l.id}>
                <Link href={`/business/${l.slug}`} className="group block">
                  <ListingImage l={l} sizes="(min-width:1024px) 25vw, 50vw" className="aspect-[4/3] rounded-xl" />
                  <h3 className="mt-3 text-[18px] font-semibold leading-tight tracking-[-0.02em] group-hover:text-bank-ink">{l.name}</h3>
                  <p className="mt-0.5 text-[15px] text-muted">
                    {categoryName(l.categoryId)} · {placeLine(l)}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* ── Close ───────────────────────────────────────────── */}
        <section className="bg-ocean py-14 text-ink md:py-16">
          <div className="frame flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h2 className="text-[clamp(24px,2.4vw,34px)] font-semibold tracking-[-0.03em]">Is your business here?</h2>
              <p className="mt-2 max-w-xl text-[17px] text-muted">A free listing takes five minutes and needs no website. Claim an existing one to add hours, photos and replies.</p>
            </div>
            <Link href="/list-your-business" className="btn btn-primary">
              List or claim your business
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
