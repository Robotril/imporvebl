import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import SearchBox from "@/components/SearchBox";
import { categories } from "@/lib/data/categories";
import { allListings } from "@/lib/repository";
import { loadStore } from "@/lib/store";

export const dynamic = "force-dynamic";
import { searchHref } from "@/lib/format";
import type { CategoryGroup } from "@/lib/types";

export const metadata: Metadata = { title: "Businesses and services by category", description: "Browse every kind of business and service in The Bahamas, from restaurants and tours to plumbers, mechanics, clinics and government offices.", alternates: { canonical: "/businesses" } };

const GROUPS: [CategoryGroup, string][] = [["food", "Food & drink"], ["stay", "Places to stay"], ["outdoors", "Beaches & nature"], ["activities", "Tours & activities"], ["transport", "Getting around"], ["shopping", "Shopping & supplies"], ["health", "Health"], ["home", "Home & construction"], ["auto", "Cars & mechanics"], ["professional", "Professional services"], ["government", "Government & utilities"], ["education", "Education"], ["community", "Community, jobs & events"]];

export default async function BusinessesPage() {
  await loadStore();
  const count = new Map<string, number>();
  for (const l of allListings()) for (const c of [l.categoryId, ...(l.subcategories ?? [])]) count.set(c, (count.get(c) ?? 0) + 1);
  return (
    <>
      <SiteHeader />
      <main id="main" className="frame pb-24 pt-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <h1 className="text-[clamp(44px,5.6vw,92px)] leading-[0.95] lg:col-span-7">Every kind of business</h1>
          <div className="lg:col-span-5"><SearchBox size="md" tone="light" placeholder="Search a business or service" /></div>
        </div>
        <div className="mt-16 columns-1 gap-10 sm:columns-2 lg:columns-3">
          {GROUPS.map(([g, label]) => (
            <section key={g} className="mb-12 break-inside-avoid" aria-labelledby={`g-${g}`}>
              <h2 id={`g-${g}`} className="text-[28px] tracking-[-0.03em]">{label}</h2>
              <ul className="mt-3">
                {categories.filter((c) => c.group === g).map((c) => (
                  <li key={c.id}>
                    <Link href={searchHref(c.plural.toLowerCase())} className="flex items-baseline justify-between gap-4 py-2 text-[17px] hover:text-bank-ink">
                      <span className="flex items-baseline gap-3"><span className="bank-bullet text-bank" aria-hidden />{c.plural}</span>
                      <span className="text-small text-muted tabular">{count.get(c.id) ?? 0}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
