import Link from "next/link";
import { islands } from "@/lib/data/islands";
import { PHOTO_CREDITS } from "@/lib/data/photos";

// The close: the reversed Potcake lockup and tagline, then plain links.

export default function SiteFooter() {
  return (
    <footer className="bg-ocean pt-2 text-ink">
      <div className="frame pt-0">
        <div className="flex flex-col gap-6 border-b border-sand-3 py-12 md:flex-row md:items-end md:justify-between">
          <Link href="/" className="flex items-center gap-4" aria-label="Potcake, home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/potcake-mark-reversed.svg" alt="" width={88} height={88} className="h-[clamp(64px,8vw,104px)] w-auto" />
            <span className="font-display text-[clamp(48px,8vw,112px)] font-extrabold leading-none tracking-[-0.04em]">Potcake</span>
          </Link>
          <p className="text-[clamp(18px,1.6vw,24px)] font-medium uppercase tracking-[0.2em] text-muted">Fetch the islands.</p>
        </div>

        <div className="mt-14 grid grid-cols-2 gap-x-6 gap-y-10 text-[15px] md:grid-cols-12">
          <div className="md:col-span-2">
            <h2 className="mb-3 font-sans text-[15px] font-semibold tracking-normal">Search</h2>
            <ul className="space-y-2">
              <li><Link className="hover:text-bank-2" href="/search?q=restaurants">Restaurants</Link></li>
              <li><Link className="hover:text-bank-2" href="/search?q=hotels">Hotels &amp; resorts</Link></li>
              <li><Link className="hover:text-bank-2" href="/search?q=beaches">Beaches</Link></li>
              <li><Link className="hover:text-bank-2" href="/search?q=things+to+do">Things to do</Link></li>
              <li><Link className="hover:text-bank-2" href="/ask">Ask The Bahamas</Link></li>
            </ul>
          </div>
          <div className="md:col-span-2">
            <h2 className="mb-3 font-sans text-[15px] font-semibold tracking-normal">Islands</h2>
            <ul className="space-y-2">
              {islands.slice(0, 6).map((i) => (
                <li key={i.id}><Link className="hover:text-bank-2" href={`/islands/${i.id}`}>{i.short}</Link></li>
              ))}
              <li><Link className="hover:text-bank-2" href="/islands">All 16 island groups</Link></li>
            </ul>
          </div>
          <div className="md:col-span-2">
            <h2 className="mb-3 font-sans text-[15px] font-semibold tracking-normal">For business</h2>
            <ul className="space-y-2">
              <li><Link className="hover:text-bank-2" href="/list-your-business">List your business</Link></li>
              <li><Link className="hover:text-bank-2" href="/list-your-business#plans">Featured &amp; Premium</Link></li>
              <li><Link className="hover:text-bank-2" href="/dashboard">Owner dashboard</Link></li>
            </ul>
          </div>
          <div className="md:col-span-2">
            <h2 className="mb-3 font-sans text-[15px] font-semibold tracking-normal">Trust</h2>
            <ul className="space-y-2">
              <li><Link className="hover:text-bank-2" href="/about#ranking">How ranking works</Link></li>
              <li><Link className="hover:text-bank-2" href="/about#sponsored">Sponsored results</Link></li>
              <li><Link className="hover:text-bank-2" href="/about#data">Where our data comes from</Link></li>
              <li><Link className="hover:text-bank-2" href="/about#reviews">Review policy</Link></li>
            </ul>
          </div>
          <div className="col-span-2 md:col-span-4">
            <p className="max-w-sm text-[16px]">One search for every island and cay. Built so that a small family business with no website can be found as easily as a resort.</p>
            <p className="mt-4 text-[15px] text-bank-2">In an emergency call 919 or 911.</p>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 pb-10 text-small text-ink/80 md:flex-row md:items-start md:justify-between">
          <div className="max-w-4xl">
            <p>© {new Date().getFullYear()} Potcake. Listings come from public sources and owners; community listings are not yet confirmed by the business.</p>
            {PHOTO_CREDITS.length > 0 && <p className="mt-2">Photographs: {PHOTO_CREDITS.join(" · ")}</p>}
          </div>
          <Link href="/list-your-business" className="btn btn-primary min-h-[40px] text-[15px]">
            Add a business, free
          </Link>
        </div>
      </div>
    </footer>
  );
}
