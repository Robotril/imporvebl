import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import SearchBox from "@/components/SearchBox";
import ResultCard from "@/components/ResultCard";
import BahamasMap from "@/components/BahamasMap";
import GoogleMap from "@/components/GoogleMap";
import { mapsSearchUrl } from "@/lib/maps";
import { islandById, islands } from "@/lib/data/islands";
import { islandPhoto } from "@/lib/data/photos";
import { galleryFor } from "@/lib/data/gallery";
import IslandGallery from "@/components/IslandGallery";
import { events, guides } from "@/lib/data/guides";
import { allListings, displayRating } from "@/lib/repository";
import { openState } from "@/lib/search/hours";
import { loadStore } from "@/lib/store";
import { searchHref } from "@/lib/format";

type P = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const i = islandById.get((await params).id);
  if (!i) return {};
  return { title: `${i.name}: restaurants, places to stay, things to do and local services`, description: i.intro.slice(0, 155), alternates: { canonical: `/islands/${i.id}` } };
}

export const dynamic = "force-dynamic";

/** Zoom that fits an island's outline in a ~650px-wide frame (Web Mercator: 256px × 2^z per 360°). */
function islandZoom(shape: [number, number][][]): number {
  const pts = shape.flat();
  const lngs = pts.map((p) => p[0]);
  const lats = pts.map((p) => p[1]);
  const span = Math.max(Math.max(...lngs) - Math.min(...lngs), (Math.max(...lats) - Math.min(...lats)) * 1.33, 0.02);
  return Math.max(7, Math.min(13, Math.floor(Math.log2(914 / (span * 1.3)))));
}

const SECTIONS: { id: string; title: string; cats: string[]; q: string }[] = [
  { id: "eat", title: "Restaurants", cats: ["restaurants", "bahamian-food", "seafood", "fish-fry", "cafes", "food-trucks", "bars"], q: "restaurants" },
  { id: "stay", title: "Places to stay", cats: ["hotels", "rentals", "guest-houses"], q: "hotels" },
  { id: "do", title: "Things to do", cats: ["tours", "boat-rentals", "fishing", "diving", "water-sports", "entertainment", "parks"], q: "things to do" },
  { id: "beaches", title: "Beaches", cats: ["beaches"], q: "beaches" },
  { id: "transport", title: "Getting around", cats: ["transportation", "car-rentals", "ferries", "airports", "marinas"], q: "transportation" },
  { id: "services", title: "Local services", cats: ["plumbers", "electricians", "home-services", "construction", "hardware", "auto-repair", "car-dealers", "healthcare", "pharmacies", "grocery", "farm-supply", "delivery", "lawyers", "banks", "professional", "government", "utilities", "schools", "community"], q: "local services" },
];

export default async function IslandPage({ params }: P) {
  const { id } = await params;
  const i = islandById.get(id);
  if (!i) notFound();
  await loadStore();
  const photo = islandPhoto(i.id);
  const here = allListings().filter((l) => l.locations.some((x) => x.islandId === i.id) || l.servesIslands?.includes(i.id));
  const islEvents = events.filter((e) => e.islandId === i.id);
  const islGuides = guides.filter((g) => g.islandIds.includes(i.id));
  const rank = (a: (typeof here)[number], b: (typeof here)[number]) => (b.verification === "verified" ? 1 : 0) - (a.verification === "verified" ? 1 : 0) || (b.rating ?? 4.2) - (a.rating ?? 4.2);

  return (
    <>
      <SiteHeader tone="dark" />
      <main id="main">
        <section className="bg-ocean pb-16 text-ink">
          <div className="frame grid gap-10 pt-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-6">
              <nav aria-label="Other islands" className="no-scrollbar -mx-[var(--gutter)] mb-10 flex gap-2 overflow-x-auto px-[var(--gutter)]">
                {islands.map((x) => (
                  <Link key={x.id} href={`/islands/${x.id}`} aria-current={x.id === i.id ? "page" : undefined} className={`flex-none px-3 py-2 text-[15px] transition-colors ${x.id === i.id ? "bg-bank text-ocean" : "bg-ocean-2 hover:bg-ocean-3"}`}>
                    {x.short}
                  </Link>
                ))}
              </nav>
              <h1 className="text-[clamp(48px,6.4vw,110px)] leading-[0.92]">{i.name}</h1>
              <p className="mt-6 max-w-[48ch] text-lead">{i.character}</p>
              <div className="mt-8 max-w-[640px]">
                <SearchBox defaultIsland={i.id} size="md" placeholder={`Search ${i.short}`} />
              </div>
              <nav aria-label="On this page" className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[16px]">
                {SECTIONS.map((s) => (
                  <a key={s.id} href={`#${s.id}`} className="link hover:text-bank-2">
                    {s.title}
                  </a>
                ))}
                <a href="#travel" className="link hover:text-bank-2">
                  Travel information
                </a>
              </nav>
            </div>
            <div className="relative -mr-[var(--gutter)] aspect-[4/3] overflow-hidden bg-bank lg:col-span-6 bank">
              {photo && <Image src={photo.src} alt={photo.alt} fill priority sizes="50vw" className="drift object-cover" />}
            </div>
          </div>
        </section>

        <section className="frame grid gap-12 py-20 lg:grid-cols-12" aria-labelledby="about-h">
          <div className="lg:col-span-6">
            <h2 id="about-h" className="text-head">
              About {i.short}
            </h2>
            <p className="mt-6 max-w-[62ch] text-[19px] leading-[1.6]">{i.intro}</p>
            <p className="mt-4 text-small text-muted">{here.length} listings on {i.name}. Missing something? <Link href="/list-your-business" className="link">Add it</Link>.</p>
          </div>
          <div className="lg:col-span-6">
            <GoogleMap title={`Satellite map of ${i.name}`} embed={{ mode: "view", lat: i.lat, lng: i.lng, zoom: islandZoom(i.shape), maptype: "satellite" }} aspect="aspect-[4/3]">
              <BahamasMap
                focusIsland={i.id}
                pins={here.filter((l) => l.locations[0]?.islandId === i.id).map((l) => ({ id: l.id, lat: l.locations[0].lat, lng: l.locations[0].lng, label: l.name, href: `/business/${l.slug}` }))}
                label={`Map of ${i.name} with ${here.length} listings`}
              />
            </GoogleMap>
            <a className="link mt-3 inline-block text-[15px] font-medium" href={mapsSearchUrl({ lat: i.lat, lng: i.lng, name: `${i.name}, The Bahamas` })} target="_blank" rel="noopener noreferrer">
              Open {i.short} in Google Maps
            </a>
          </div>
        </section>

        <IslandGallery items={galleryFor(i.id)} island={i.short} />

        {SECTIONS.map((s, n) => {
          const items = here.filter((l) => s.cats.includes(l.categoryId)).sort(rank).slice(0, s.id === "services" ? 8 : 4);
          return (
            <section key={s.id} id={s.id} className={`scroll-mt-6 py-16 ${n % 2 === 0 ? "bg-sand-2" : ""}`} aria-labelledby={`${s.id}-h`}>
              <div className="frame grid gap-8 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <h2 id={`${s.id}-h`} className="text-[clamp(30px,3vw,48px)] leading-[1]">
                    {s.title}
                  </h2>
                  <Link href={searchHref(s.q, { island: i.id })} className="link mt-4 inline-block text-[17px] font-medium">
                    Search all {s.title.toLowerCase()} on {i.short}
                  </Link>
                </div>
                <div className="lg:col-span-8">
                  {items.length ? (
                    items.map((l) => <ResultCard key={l.id} l={l} open={openState(l)} rating={displayRating(l)} />)
                  ) : (
                    <div className="bg-paper p-6 bank-sm">
                      <p className="text-[17px]">
                        Nothing listed here yet for {i.short}. Search will suggest the closest alternatives, including nearby islands.
                      </p>
                      <div className="mt-4 flex flex-wrap gap-3">
                        <Link href={searchHref(s.q, { island: i.id })} className="btn btn-dark">
                          See alternatives
                        </Link>
                        <Link href="/list-your-business" className="btn btn-quiet">
                          Add a business
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>
          );
        })}

        <section id="travel" className="scroll-mt-6 bg-ocean py-20 text-ink" aria-labelledby="travel-h">
          <div className="frame grid gap-10 lg:grid-cols-12">
            <h2 id="travel-h" className="text-head lg:col-span-4">
              Travel information
            </h2>
            <dl className="grid gap-8 sm:grid-cols-2 lg:col-span-8">
              <div>
                <dt className="text-[20px] font-semibold">Getting there</dt>
                <dd className="mt-2 text-[17px]">{i.gettingThere}</dd>
              </div>
              <div>
                <dt className="text-[20px] font-semibold">Getting around</dt>
                <dd className="mt-2 text-[17px]">{i.gettingAround}</dd>
              </div>
              <div>
                <dt className="text-[20px] font-semibold">Airports</dt>
                <dd className="mt-2 text-[17px]">{i.airports.join(", ")}</dd>
              </div>
              <div>
                <dt className="text-[20px] font-semibold">Settlements</dt>
                <dd className="mt-2 text-[17px]">{i.settlements.map((s) => s.name).join(", ")}</dd>
              </div>
            </dl>
            <p className="text-small text-bank-2 lg:col-span-8 lg:col-start-5">Schedules and services change. Confirm with airlines, ferry operators and accommodation before you travel.</p>
          </div>
        </section>

        {(islEvents.length > 0 || islGuides.length > 0) && (
          <section className="frame grid gap-12 py-20 lg:grid-cols-2" aria-label="Events and guides">
            {islEvents.length > 0 && (
              <div>
                <h2 className="text-[clamp(30px,3vw,48px)]">Events on {i.short}</h2>
                <ul className="mt-6 space-y-5">
                  {islEvents.map((e) => (
                    <li key={e.id}>
                      <p className="text-[20px] font-medium">{e.name}</p>
                      <p className="text-[16px]">{e.description}</p>
                      <p className="text-small text-muted">
                        {e.when} · {e.settlement}
                        {e.note ? ` · ${e.note}` : ""}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {islGuides.length > 0 && (
              <div>
                <h2 className="text-[clamp(30px,3vw,48px)]">Guides</h2>
                <ul className="mt-6 space-y-3">
                  {islGuides.map((g) => (
                    <li key={g.id}>
                      <Link href={`/guides/${g.slug}`} className="group block bg-sand-2 p-5 hover:bg-sand-3 bank-sm">
                        <p className="text-[20px] font-medium group-hover:text-bank-ink">{g.title}</p>
                        <p className="text-[16px]">{g.summary}</p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
