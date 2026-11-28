import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ExploreChart from "@/components/ExploreChart";
import { islands } from "@/lib/data/islands";
import { islandPhoto } from "@/lib/data/photos";
import { allListings } from "@/lib/repository";
import { loadStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "The islands of The Bahamas",
  description: "Explore all sixteen island groups of The Bahamas: what each is like, how to get there, and what you can find on each one.",
  alternates: { canonical: "/islands" },
};

export default async function IslandsPage() {
  await loadStore();
  const counts = new Map<string, number>();
  for (const l of allListings()) for (const loc of l.locations) counts.set(loc.islandId, (counts.get(loc.islandId) ?? 0) + 1);
  return (
    <>
      <SiteHeader tone="dark" />
      <main id="main">
        <section className="contours bg-ocean pb-20 pt-8 text-ink">
          <div className="frame">
            <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <h1 className="text-[clamp(40px,5vw,84px)] leading-[0.95]">The chart of The Bahamas</h1>
              <p className="max-w-md text-[18px] text-ink/85">Sixteen island groups, 700 islands and cays, the seas between them and who lives there. Point at anything.</p>
            </div>
            <ExploreChart counts={Object.fromEntries(counts)} />
          </div>
        </section>
        <section className="frame py-24" aria-labelledby="all-h">
          <h2 id="all-h" className="mb-10 text-head">
            Every island group
          </h2>
          <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {islands.map((i, n) => {
              const p = islandPhoto(i.id);
              return (
                <li key={i.id} data-reveal style={{ ["--i" as string]: n % 4 }}>
                  <Link href={`/islands/${i.id}`} className="group block">
                    <div className="relative aspect-[4/3] overflow-hidden bg-ocean-2 bank-sm">
                      {p ? <Image src={p.src} alt={p.alt} fill sizes="(min-width:1024px) 24vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-105" /> : <div className="flex h-full items-end p-4 text-[40px] font-semibold tracking-[-0.04em] text-bank-2">{i.short}</div>}
                    </div>
                    <h3 className="mt-4 text-[24px] tracking-[-0.03em] group-hover:text-bank-ink">{i.name}</h3>
                    <p className="mt-1 text-[16px]">{i.character}</p>
                    <p className="mt-1 text-small text-muted tabular">{counts.get(i.id) ?? 0} listings</p>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
