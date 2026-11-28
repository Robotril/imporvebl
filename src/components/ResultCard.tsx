import Image from "next/image";
import Link from "next/link";
import type { OpenState } from "@/lib/search/hours";
import { formatTime } from "@/lib/search/hours";
import { directionsUrl, formatDistance } from "@/lib/search/geo";
import type { Listing } from "@/lib/types";
import { categoryName, placeLine, priceLabel, telHref } from "@/lib/format";
import { InitialTile, SponsoredLabel, Stars, TrustBadge } from "./ui";
import TrackLink from "./TrackLink";

export function OpenBadge({ open }: { open: OpenState }) {
  if (!open.known) return null;
  if (open.open)
    return (
      <span className="inline-flex items-center gap-2 text-small font-medium text-bank-ink">
        <span className="live-dot" aria-hidden />
        Open now{open.closesAt ? ` · until ${formatTime(open.closesAt)}` : ""}
      </span>
    );
  return <span className="text-small font-medium text-coral">Closed{open.opensAt ? ` · opens ${open.opensAt.includes(" ") ? open.opensAt.replace(/(\d+:\d+)/, (m) => formatTime(m)) : formatTime(open.opensAt)}` : ""}</span>;
}

export default function ResultCard({
  l,
  open,
  distanceKm,
  why,
  sponsored,
  rating,
}: {
  l: Listing;
  open: OpenState;
  distanceKm?: number;
  why?: string[];
  sponsored?: boolean;
  rating?: { rating?: number; count: number };
}) {
  const loc = l.locations[0];
  const href = `/business/${l.slug}`;
  const r = rating ?? { rating: l.rating, count: l.reviewCount ?? 0 };
  return (
    <article className={`group grid grid-cols-[76px_1fr] gap-4 py-5 sm:grid-cols-[112px_1fr] sm:gap-6 ${sponsored ? "bg-gold-2/60 px-4 sm:px-5" : ""}`} data-id={l.id}>
      <Link href={href} className="relative block aspect-square overflow-hidden bank-sm" tabIndex={-1} aria-hidden>
        {l.photo ? <Image src={l.photo} alt="" fill sizes="112px" className="object-cover transition-transform duration-500 group-hover:scale-105" /> : <InitialTile l={l} className="h-full w-full text-[20px] sm:text-[26px]" />}
      </Link>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {sponsored && <SponsoredLabel tier={l.tier} />}
          <TrustBadge l={l} />
        </div>
        <h3 className="mt-1.5 text-[20px] leading-tight tracking-[-0.02em] sm:text-[22px]">
          <Link href={href} className="hover:text-bank-ink">
            {l.name}
          </Link>
        </h3>
        <p className="mt-1 text-[15px] text-muted">
          {[categoryName(l.categoryId), placeLine(l), priceLabel(l.priceLevel), distanceKm !== undefined ? formatDistance(distanceKm) : undefined].filter(Boolean).join(" · ")}
        </p>
        <p className="mt-2 line-clamp-2 max-w-[62ch] text-[16px]">{l.description}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
          <Stars rating={r.rating} count={r.count} sample={l.verification === "sample"} />
          <OpenBadge open={open} />
          {why && why.length > 0 && <span className="text-small text-muted">Matches: {why.slice(0, 3).join(", ")}</span>}
        </div>
        {l.offer && sponsored && <p className="mt-2 text-[15px] font-medium">Offer: {l.offer}</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          {l.phone && (
            <TrackLink listingId={l.id} kind="call" href={telHref(l.phone)} className="btn btn-quiet min-h-[40px] px-3 text-[15px]">
              Call {l.phone}
            </TrackLink>
          )}
          {l.website && (
            <TrackLink listingId={l.id} kind="website" href={l.website} external className="btn btn-quiet min-h-[40px] px-3 text-[15px]">
              Website
            </TrackLink>
          )}
          {loc && (
            <TrackLink listingId={l.id} kind="directions" href={directionsUrl(loc.lat, loc.lng)} external className="btn btn-quiet min-h-[40px] px-3 text-[15px]">
              Directions
            </TrackLink>
          )}
        </div>
      </div>
    </article>
  );
}
