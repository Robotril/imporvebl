import Link from "next/link";
import { islands } from "@/lib/data/islands";
import { PHOTO_CREDITS } from "@/lib/data/photos";

// The close: the name built from blocks of sea and bank, then plain links.
const LETTERS = "BAHAMAS".split("");
const HEIGHTS = [100, 78, 92, 66, 86, 72, 96];
const FILLS = ["#44c2bd", "#123d61", "#8fdcd6", "#1c5078", "#44c2bd", "#f1c04f", "#8fdcd6"];

export default function SiteFooter() {
  return (
    <footer className="bg-ocean pt-2 text-sand">
      <div className="frame pt-0">
        <div className="flex h-[22svh] min-h-[150px] items-end gap-1 md:h-[34svh] md:max-h-[340px]" aria-hidden>
          {LETTERS.map((ch, i) => (
            <div key={i} className={`flex flex-1 items-end justify-center pb-[2%] ${i === 0 ? "bank-sm" : ""} ${i === LETTERS.length - 1 ? "bank" : ""}`} style={{ height: `${HEIGHTS[i]}%`, background: FILLS[i], color: FILLS[i] === "#123d61" || FILLS[i] === "#1c5078" ? "#f6f2ea" : "#0a2c4a" }}>
              <span className="text-[clamp(40px,11vw,190px)] font-semibold leading-[0.8] tracking-[-0.06em]">{ch}</span>
            </div>
          ))}
        </div>
        <p className="sr-only">Bahamas Search</p>

        <div className="mt-14 grid grid-cols-2 gap-x-6 gap-y-10 text-[15px] md:grid-cols-12">
          <div className="md:col-span-2">
            <h2 className="mb-3 text-[15px] font-semibold tracking-normal">Search</h2>
            <ul className="space-y-2">
              <li><Link className="hover:text-bank-2" href="/search?q=restaurants">Restaurants</Link></li>
              <li><Link className="hover:text-bank-2" href="/search?q=hotels">Hotels &amp; resorts</Link></li>
              <li><Link className="hover:text-bank-2" href="/search?q=beaches">Beaches</Link></li>
              <li><Link className="hover:text-bank-2" href="/search?q=things+to+do">Things to do</Link></li>
              <li><Link className="hover:text-bank-2" href="/ask">Ask The Bahamas</Link></li>
            </ul>
          </div>
          <div className="md:col-span-2">
            <h2 className="mb-3 text-[15px] font-semibold tracking-normal">Islands</h2>
            <ul className="space-y-2">
              {islands.slice(0, 6).map((i) => (
                <li key={i.id}><Link className="hover:text-bank-2" href={`/islands/${i.id}`}>{i.short}</Link></li>
              ))}
              <li><Link className="hover:text-bank-2" href="/islands">All 16 island groups</Link></li>
            </ul>
          </div>
          <div className="md:col-span-2">
            <h2 className="mb-3 text-[15px] font-semibold tracking-normal">For business</h2>
            <ul className="space-y-2">
              <li><Link className="hover:text-bank-2" href="/list-your-business">List your business</Link></li>
              <li><Link className="hover:text-bank-2" href="/list-your-business#plans">Featured &amp; Premium</Link></li>
              <li><Link className="hover:text-bank-2" href="/dashboard">Owner dashboard</Link></li>
              <li><Link className="hover:text-bank-2" href="/deals">Deals</Link></li>
            </ul>
          </div>
          <div className="md:col-span-2">
            <h2 className="mb-3 text-[15px] font-semibold tracking-normal">Trust</h2>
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

        <div className="mt-14 flex flex-col gap-4 pb-10 text-small text-sand/80 md:flex-row md:items-start md:justify-between">
          <div className="max-w-4xl">
            <p>© {new Date().getFullYear()} Bahamas Search. Listings marked “Sample listing” are demonstration data, not real businesses.</p>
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
