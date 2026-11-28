import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { SponsoredLabel, TrustBadge } from "@/components/ui";
import { allListings } from "@/lib/repository";
import { loadStore } from "@/lib/store";
import { categoryName, placeLine } from "@/lib/format";

export const metadata: Metadata = { title: "Deals and offers", description: "Current offers from businesses across The Bahamas.", alternates: { canonical: "/deals" } };
export const dynamic = "force-dynamic";

export default async function DealsPage() {
  await loadStore();
  const deals = allListings().filter((l) => l.offer && l.tier !== "free");
  return (
    <>
      <SiteHeader />
      <main id="main" className="frame pb-24 pt-10">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <h1 className="text-[clamp(44px,5.6vw,92px)] leading-[0.95] lg:col-span-7">Deals</h1>
          <p className="text-[18px] lg:col-span-5">Offers published by businesses on Featured and Premium plans. Every offer here is a paid placement and is labelled as one. Confirm terms with the business before you go.</p>
        </div>
        {deals.length ? (
          <ul className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {deals.map((l) => (
              <li key={l.id}>
                <Link href={`/business/${l.slug}`} className="group flex h-full flex-col bg-paper p-6 lift bank-sm">
                  <div className="flex flex-wrap gap-2"><SponsoredLabel tier={l.tier} /><TrustBadge l={l} /></div>
                  <p className="mt-6 text-[26px] font-semibold leading-tight tracking-[-0.03em]">{l.offer}</p>
                  <p className="mt-auto pt-6 text-[17px] font-medium group-hover:text-bank-ink">{l.name}</p>
                  <p className="text-[15px] text-muted">{categoryName(l.categoryId)} · {placeLine(l)}</p>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-14 text-[18px]">No offers running right now.</p>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
