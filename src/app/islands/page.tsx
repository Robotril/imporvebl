import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import BahamasMap from "@/components/BahamasMap";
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
        <section className="bg-ocean pb-20 pt-10 text-sand">
          <div className="frame grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-4">
              <h1 className="text-[clamp(44px,5.6vw,92px)] leading-[0.95]">Sixteen island groups</h1>
              <p className="mt-6 max-w-md text-lead">More than 700 islands and cays across 100,000 square miles of sea. Choose one on the map to see what's there.</p>
            </div>
            <div className="lg:col-span-8">
              <BahamasMap linkIslands tone="dark" label="Interactive map of The Bahamas. Select an island group to explore it." />
              <p className="mt-2 text-small text-bank-2">Schematic map: island shapes are simplified.</p>
            </div>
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
