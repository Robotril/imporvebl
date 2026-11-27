import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = { title: "How Bahamas Search works", description: "How results are ranked, how sponsored placements work, where listings come from and how reviews are moderated.", alternates: { canonical: "/about" } };

const SECTIONS = [
  {
    id: "ranking",
    title: "How ranking works",
    body: [
      "Results are ordered by how well a listing matches what you asked for: the category, the words you used, the island or settlement, and details such as “open late” or “family-friendly”.",
      "After relevance come smaller signals: distance when you share your location, ratings (weighted so that a few reviews can't outrank many), whether details are verified, and how complete a listing is.",
      "When we can't find an exact match, we say so plainly, then show the closest useful alternatives: related services on the same island, the same service on nearby islands, and guides. We never invent businesses, phone numbers, hours or ratings to fill a page.",
    ],
  },
  {
    id: "sponsored",
    title: "Sponsored and featured placements",
    body: [
      "Businesses on Featured and Premium plans can appear in a separate, labelled “Sponsored” slot above the results, and in the Featured section of the homepage.",
      "A sponsored placement is only shown when the business is relevant to the search: a plumber can't sponsor a search for restaurants.",
      "Paying never changes a listing's position in the organic results. The ranking code doesn't read the plan a business is on, and our automated tests check that promoting a business leaves the organic order unchanged.",
    ],
  },
  {
    id: "data",
    title: "Where our listings come from",
    body: [
      "Business owners and staff add and update their own listings. Customers suggest businesses and corrections. Public places and public services are described from official and public information, without contact details or hours we can't confirm.",
      "We add listings from licensed or openly licensed directories and official tourism and government sources only where their terms allow it, and we keep a record of the source of every listing.",
      "Every new listing and change is checked before it appears. Listings not confirmed in twelve months are flagged for review. You can report a closed business, wrong details or a duplicate from any listing.",
      "Listings marked “Sample listing” are demonstration data used while the platform is being built. They are not real businesses and are hidden from search engines.",
    ],
  },
  {
    id: "reviews",
    title: "Review policy",
    body: [
      "Reviews are written by signed-in members and are checked before they appear. Reviews containing links, repeated text or other spam signals are held for a closer look.",
      "Businesses can't pay to add, remove or reorder reviews, and can't offer incentives for reviews. A review marked “Verified visit” has been checked against a receipt or booking.",
      "If a review breaks the rules, report it and a moderator will look at it.",
    ],
  },
];

export default function About() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="frame pb-24 pt-10">
        <div className="grid gap-8 lg:grid-cols-12">
          <h1 className="text-[clamp(44px,5.6vw,92px)] leading-[0.95] lg:col-span-7">How Bahamas Search works</h1>
          <nav aria-label="On this page" className="flex flex-col gap-2 text-[17px] lg:col-span-4 lg:col-start-9 lg:self-end">
            {SECTIONS.map((s) => (
              <a key={s.id} href={`#${s.id}`} className="flex items-baseline gap-3 hover:text-bank-ink">
                <span className="bank-bullet text-bank" aria-hidden />
                {s.title}
              </a>
            ))}
          </nav>
        </div>
        {SECTIONS.map((s, i) => (
          <section key={s.id} id={s.id} className={`mt-16 grid scroll-mt-6 gap-6 p-6 md:p-10 lg:grid-cols-12 ${i % 2 === 0 ? "bg-sand-2" : ""}`}>
            <h2 className="text-[clamp(30px,3vw,48px)] leading-[1] lg:col-span-4">{s.title}</h2>
            <div className="space-y-4 text-[18px] leading-[1.6] lg:col-span-7 lg:col-start-6">
              {s.body.map((p, j) => (
                <p key={j}>{p}</p>
              ))}
            </div>
          </section>
        ))}
        <p className="mt-16 text-[18px]">
          Questions or corrections? <Link href="/list-your-business" className="link">Add or update a listing</Link>, or use “Report a problem” on any listing.
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
