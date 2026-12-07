import type { Metadata } from "next";
import ListingImage from "@/components/ListingImage";
import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import BahamasMap from "@/components/BahamasMap";
import GoogleMap from "@/components/GoogleMap";
import { LPIA, mapsDirectionsUrl, mapsSearchUrl } from "@/lib/maps";
import ResultCard, { OpenBadge } from "@/components/ResultCard";
import TrackLink from "@/components/TrackLink";
import ViewBeacon from "@/components/ViewBeacon";
import { ClaimForm, ReportForm, ReviewForm } from "@/components/forms";
import { Notice, SponsoredLabel, StarRow, Stars, TrustBadge } from "@/components/ui";
import { allListings, approvedReviews, displayRating, listingBySlug } from "@/lib/repository";
import { getSession } from "@/lib/session";
import { loadStore } from "@/lib/store";
import { openState, formatTime } from "@/lib/search/hours";
import { runSearch } from "@/lib/search/service";
import { categoryById } from "@/lib/data/categories";
import { islandById } from "@/lib/data/islands";
import { gallery } from "@/lib/data/gallery";
import IslandGallery from "@/components/IslandGallery";
import { categoryName, DAY_NAMES, placeLine, priceLabel, searchHref, siteUrl, telHref } from "@/lib/format";

type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  await loadStore();
  const l = listingBySlug((await params).slug);
  if (!l) return { title: "Not found" };
  const isl = islandById.get(l.locations[0]?.islandId ?? "");
  return {
    title: `${l.name}, ${categoryName(l.categoryId)} in ${l.locations[0]?.settlement ?? isl?.name}`,
    description: l.description,
    alternates: { canonical: `/business/${l.slug}` },
    // Sample listings are demonstration data and must never be indexed.
    robots: l.verification === "sample" ? { index: false, follow: false } : undefined,
    openGraph: { title: l.name, description: l.description, images: l.photo ? [l.photo] : undefined },
  };
}

export const dynamic = "force-dynamic";

export default async function BusinessPage({ params }: P) {
  const { slug } = await params;
  await loadStore();
  const l = listingBySlug(slug);
  if (!l) notFound();
  const session = await getSession();
  const loc = l.locations[0];
  const isl = loc ? islandById.get(loc.islandId) : undefined;
  const cat = categoryById.get(l.categoryId);
  const open = openState(l);
  const rating = displayRating(l);
  const reviews = approvedReviews(l.id);
  const sample = l.verification === "sample";
  const today = new Date().toLocaleDateString("en-US", { weekday: "long", timeZone: "America/Nassau" });

  // Nearby alternatives in the same category (organic only).
  const nearby = runSearch(cat?.plural.toLowerCase() ?? "", { island: loc?.islandId, log: false, pageSize: 6 })
    .results.filter((r) => r.listing.id !== l.id)
    .slice(0, 3);

  const jsonLd =
    !sample && l.kind === "business"
      ? {
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          name: l.name,
          description: l.description,
          url: `${siteUrl()}/business/${l.slug}`,
          telephone: l.phone,
          sameAs: l.website ? [l.website] : undefined,
          address: loc ? { "@type": "PostalAddress", streetAddress: loc.address, addressLocality: loc.settlement, addressRegion: isl?.name, addressCountry: "BS" } : undefined,
          geo: loc ? { "@type": "GeoCoordinates", latitude: loc.lat, longitude: loc.lng } : undefined,
          aggregateRating: rating.rating && rating.count ? { "@type": "AggregateRating", ratingValue: rating.rating, reviewCount: rating.count } : undefined,
        }
      : !sample && l.kind === "place"
        ? { "@context": "https://schema.org", "@type": l.categoryId === "beaches" ? "Beach" : "TouristAttraction", name: l.name, description: l.description, geo: loc ? { "@type": "GeoCoordinates", latitude: loc.lat, longitude: loc.lng } : undefined }
        : null;

  return (
    <>
      <SiteHeader />
      <main id="main">
        {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />}
        <ViewBeacon listingId={l.id} />
        <nav aria-label="Breadcrumb" className="frame pt-4 text-[15px] text-muted">
          <ol className="flex flex-wrap gap-2">
            <li>
              <Link href="/" className="hover:text-ink">Home</Link> /
            </li>
            {isl && (
              <li>
                <Link href={`/islands/${isl.id}`} className="hover:text-ink">{isl.name}</Link> /
              </li>
            )}
            <li>
              <Link href={searchHref(cat?.plural.toLowerCase() ?? "", { island: isl?.id })} className="hover:text-ink">{cat?.plural}</Link>
            </li>
          </ol>
        </nav>

        <section className="frame grid gap-10 pb-16 pt-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-3">
              <TrustBadge l={l} />
              {l.tier !== "free" && <SponsoredLabel tier={l.tier} />}
              <span className="text-small text-muted">Updated {new Date(l.updatedAt).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</span>
            </div>
            <h1 className="mt-4 text-title leading-tight">{l.name}</h1>
            <p className="mt-4 text-lead">
              {[categoryName(l.categoryId), placeLine(l), priceLabel(l.priceLevel)].filter(Boolean).join(" · ")}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
              <Stars rating={rating.rating} count={rating.count} sample={sample} />
              <OpenBadge open={open} />
            </div>

            {sample && (
              <div className="mt-6">
                <Notice tone="warn">
                  <strong className="font-semibold">This is a sample listing.</strong> It shows how a business profile looks. The business, phone number (a reserved fictional 555-01xx number) and reviews are not real.
                </Notice>
              </div>
            )}
            {l.verification === "public" && (
              <div className="mt-6">
                <Notice>
                  A public place or service, described from public information. We don't show opening hours or fees we can't confirm: check with the operator or official source before you go.
                </Notice>
              </div>
            )}

            <p className="mt-8 max-w-[62ch] text-[19px] leading-[1.55]">{l.longDescription ?? l.description}</p>
            {l.longDescription && (
              <p className="mt-3 max-w-[62ch] text-small text-muted">Summary written by Potcake with AI help, using only the public information we hold for this listing. It isn't a review.</p>
            )}
            {l.source && <p className="mt-1 max-w-[62ch] text-small text-muted">Source: {l.source}</p>}

            {l.offer && l.tier !== "free" && <p className="mt-6 inline-block bg-gold-2 px-4 py-3 text-[17px] font-medium">Offer: {l.offer}</p>}

            <div className="mt-8 flex flex-wrap gap-3">
              {l.phone && (
                <TrackLink listingId={l.id} kind="call" href={telHref(l.phone)} className="btn btn-dark">
                  Call {l.phone}
                </TrackLink>
              )}
              {l.website && (
                <TrackLink listingId={l.id} kind="website" href={l.website} external className="btn btn-quiet">
                  Visit website
                </TrackLink>
              )}
              {loc && (
                <TrackLink listingId={l.id} kind="directions" href={mapsDirectionsUrl({ lat: loc.lat, lng: loc.lng })} external className="btn btn-quiet">
                  Directions
                </TrackLink>
              )}
            </div>

            {l.services && l.services.length > 0 && (
              <div className="mt-12">
                <h2 className="text-[28px]">Services</h2>
                <ul className="mt-4 grid gap-x-8 gap-y-2 sm:grid-cols-2">
                  {l.services.map((s) => (
                    <li key={s} className="flex items-baseline gap-3 text-[17px]">
                      <span className="bank-bullet text-bank" aria-hidden />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {(l.amenities?.length || l.tags?.length) && (
              <div className="mt-10">
                <h2 className="text-[28px]">Good to know</h2>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {[...(l.amenities ?? []), ...(l.tags ?? []).map((t) => t.replace(/-/g, " "))].map((t) => (
                    <li key={t} className="bg-sand-2 px-3 py-1.5 text-[15px] first-letter:uppercase">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <aside className="space-y-8 lg:col-span-5">
            <div>
              <ListingImage l={l} sizes="40vw" className="aspect-[4/3] bank" label priority />
              {l.photo ? (
                l.photoCredit && <p className="mt-2 text-small text-muted">{l.photoCredit}</p>
              ) : (
                <p className="mt-2 text-small text-muted">Illustration, not a photo of this business. Own it? Claim the listing to add real photos.</p>
              )}
            </div>

            <div className="bg-paper p-6">
              <h2 className="text-[22px]">Location</h2>
              {loc && (
                <>
                  <p className="mt-2 text-[17px]">
                    {loc.address ? `${loc.address}, ` : ""}
                    {loc.settlement}, {isl?.name}
                  </p>
                  {l.mobile && <p className="mt-1 text-[15px] text-muted">Travels to customers{l.servesIslands?.length ? ` across ${l.servesIslands.map((i) => islandById.get(i)?.short ?? "all islands").join(", ")}` : ""}.</p>}
                  <GoogleMap
                    className="mt-4"
                    title={`Google map of ${l.name}`}
                    embed={
                      // Real public places are searched by name so Google can show its own
                      // place card; other listings are shown by coordinates only.
                      l.verification !== "sample"
                        ? { mode: "place", q: `${l.name}, ${loc.address ? `${loc.address}, ` : ""}${loc.settlement}, The Bahamas`, zoom: 15 }
                        : { mode: "view", lat: loc.lat, lng: loc.lng, zoom: 16 }
                    }
                  >
                    <div className="flex h-full items-center">
                      <BahamasMap pins={[{ id: l.id, lat: loc.lat, lng: loc.lng, label: l.name }]} focusIsland={loc.islandId} label={`Map showing ${l.name} on ${isl?.name}`} />
                    </div>
                  </GoogleMap>
                  <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[15px] font-medium">
                    <a className="link" href={mapsSearchUrl({ lat: loc.lat, lng: loc.lng, name: l.verification !== "sample" ? l.name : undefined })} target="_blank" rel="noopener noreferrer">
                      Open in Google Maps
                    </a>
                    <a className="link" href={mapsDirectionsUrl({ lat: loc.lat, lng: loc.lng })} target="_blank" rel="noopener noreferrer">
                      Directions from where I am
                    </a>
                    {loc.islandId === "nassau-paradise-island" && (
                      <a className="link" href={mapsDirectionsUrl({ lat: loc.lat, lng: loc.lng, origin: LPIA })} target="_blank" rel="noopener noreferrer">
                        Directions from the airport (LPIA)
                      </a>
                    )}
                  </div>
                </>
              )}
            </div>

            {l.hours && (
              <div className="bg-paper p-6">
                <h2 className="text-[22px]">Opening hours</h2>
                {!l.hoursVerified && <p className="hint">Hours not yet confirmed by the business.</p>}
                <table className="mt-3 w-full text-[16px] tabular">
                  <tbody>
                    {[1, 2, 3, 4, 5, 6, 0].map((d) => {
                      const h = l.hours![d as 0];
                      const isToday = DAY_NAMES[d] === today;
                      return (
                        <tr key={d} className={isToday ? "font-semibold" : ""}>
                          <th scope="row" className="py-1 pr-4 text-left font-[inherit]">
                            {DAY_NAMES[d]}
                          </th>
                          <td className="py-1 text-right">{h ? `${formatTime(h.open)} – ${formatTime(h.close)}` : "Closed"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            <details className="group bg-paper p-6">
              <summary className="cursor-pointer list-none text-[18px] font-medium [&::-webkit-details-marker]:hidden">
                Report a problem with this listing <span aria-hidden className="float-right transition-transform group-open:rotate-45">+</span>
              </summary>
              <div className="mt-4">
                <ReportForm listingId={l.id} />
              </div>
            </details>
            {l.kind === "business" && (
              <details id="claim" className="group scroll-mt-6 bg-paper p-6">
                <summary className="cursor-pointer list-none text-[18px] font-medium [&::-webkit-details-marker]:hidden">
                  Is this your business? <span aria-hidden className="float-right transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-[16px]">Claim it to update your details, add photos and see how many people find you. Claiming is free.</p>
                <div className="mt-4">
                  <ClaimForm listingId={l.id} />
                </div>
              </details>
            )}
          </aside>
        </section>

        <IslandGallery items={gallery.filter((g) => g.href === `/business/${l.slug}`)} island={l.name} title={`Photos of ${l.name}`} intro="Taken by Potcake on a visit." linkTiles={false} />

        <section className="bg-sand-2 py-20" aria-labelledby="reviews-h">
          <div className="frame grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 id="reviews-h" className="text-head">
                Reviews
              </h2>
              {rating.count > 0 ? (
                <p className="mt-3 text-[17px]">
                  {rating.rating?.toFixed(1)} out of 5 from {rating.count} reviews{sample ? " (sample figures)" : ""}. {reviews.length > 0 ? `${reviews.length} written on Potcake.` : ""}
                </p>
              ) : (
                <p className="mt-3 text-[17px]">No reviews yet. Been here? Your review is the first thing the next person will read, so tell them what it was really like.</p>
              )}
              <ul className="mt-8 space-y-6">
                {reviews.map((r) => (
                  <li key={r.id} className="bg-paper p-6">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-2" aria-label={`${r.rating} out of 5`}>
                        <StarRow value={r.rating} size={16} />
                      </span>
                      <span className="font-medium">{r.author}</span>
                      {r.verifiedVisit && <span className="text-small font-medium text-bank-ink">Verified visit</span>}
                      <span className="text-small text-muted">{new Date(r.createdAt).toLocaleDateString("en-GB", { month: "short", year: "numeric" })}</span>
                    </div>
                    {r.title && <h3 className="mt-3 text-[19px]">{r.title}</h3>}
                    <p className="mt-2 text-[16px]">{r.body}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="lg:col-span-5">
              <h3 className="text-[26px]">Write a review</h3>
              <div className="mt-5">
                <ReviewForm listingId={l.id} signedIn={!!session} path={`/business/${l.slug}`} />
              </div>
            </div>
          </div>
        </section>

        {nearby.length > 0 && (
          <section className="frame py-20" aria-labelledby="nearby-h">
            <h2 id="nearby-h" className="text-head">
              More {cat?.plural.toLowerCase()} on {isl?.short}
            </h2>
            <div className="mt-6 max-w-4xl">
              {nearby.map((r) => (
                <ResultCard key={r.listing.id} l={r.listing} open={r.open} rating={displayRating(r.listing)} />
              ))}
            </div>
          </section>
        )}
        <p className="sr-only">{allListings().length} listings on Potcake.</p>
      </main>
      <SiteFooter />
    </>
  );
}
