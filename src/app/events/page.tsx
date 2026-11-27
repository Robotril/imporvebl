import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { TrustBadge } from "@/components/ui";
import { events } from "@/lib/data/guides";
import { islandById } from "@/lib/data/islands";

export const metadata: Metadata = { title: "Events and festivals in The Bahamas", description: "Junkanoo, regattas, homecomings and festivals across the islands, with their usual timing.", alternates: { canonical: "/events" } };

const MONTHS = ["Weekly", "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export default function EventsPage() {
  const now = new Date().getMonth() + 1;
  const sorted = [...events].sort((a, b) => (a.month === 0 ? 99 : (a.month - now + 12) % 12) - (b.month === 0 ? 99 : (b.month - now + 12) % 12));
  return (
    <>
      <SiteHeader />
      <main id="main" className="frame pb-24 pt-10">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <h1 className="text-[clamp(44px,5.6vw,92px)] leading-[0.95] lg:col-span-7">Events &amp; festivals</h1>
          <p className="text-[18px] lg:col-span-5">Listed from the next one round. Dates for recurring events move each year; we show the usual timing until organisers confirm. Businesses on Featured and Premium plans can publish their own events.</p>
        </div>
        <ol className="mt-16">
          {sorted.map((e, i) => (
            <li key={e.id} className={`grid gap-4 px-4 py-8 sm:grid-cols-[200px_1fr] sm:px-6 ${i % 2 === 0 ? "bg-sand-2" : ""}`}>
              <p className="text-[32px] font-semibold leading-none tracking-[-0.04em]">{MONTHS[e.month]}</p>
              <div>
                <div className="flex flex-wrap items-center gap-3"><TrustBadge l={e} /></div>
                <h2 className="mt-2 text-[28px] tracking-[-0.03em]">{e.name}</h2>
                <p className="mt-2 max-w-[62ch] text-[17px]">{e.description}</p>
                <p className="mt-2 text-small text-muted">{e.when} · {e.settlement}, <Link className="link" href={`/islands/${e.islandId}`}>{islandById.get(e.islandId)!.name}</Link>{e.note ? ` · ${e.note}` : ""}</p>
              </div>
            </li>
          ))}
        </ol>
      </main>
      <SiteFooter />
    </>
  );
}
