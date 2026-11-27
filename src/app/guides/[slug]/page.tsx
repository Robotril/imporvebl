import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { guides } from "@/lib/data/guides";
import { categoryById } from "@/lib/data/categories";
import { islandById } from "@/lib/data/islands";
import { searchHref } from "@/lib/format";

type P = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return guides.map((g) => ({ slug: g.slug })); }
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const g = guides.find((x) => x.slug === slug);
  return g ? { title: g.title, description: g.summary, alternates: { canonical: `/guides/${g.slug}` } } : {};
}

export default async function GuidePage({ params }: P) {
  const { slug } = await params;
  const g = guides.find((x) => x.slug === slug);
  if (!g) notFound();
  const island = g.islandIds[0] !== "*" ? islandById.get(g.islandIds[0]) : undefined;
  const ld = { "@context": "https://schema.org", "@type": "Article", headline: g.title, description: g.summary, dateModified: g.updatedAt };
  return (
    <>
      <SiteHeader />
      <main id="main" className="frame grid gap-12 pb-24 pt-10 lg:grid-cols-12">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
        <article className="lg:col-span-7">
          <p className="text-[16px] text-muted">{island ? <Link className="link" href={`/islands/${island.id}`}>{island.name}</Link> : "All islands"} · updated {new Date(g.updatedAt).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</p>
          <h1 className="mt-4 text-[clamp(40px,4.6vw,72px)] leading-[0.98]">{g.title}</h1>
          <p className="mt-6 text-lead">{g.summary}</p>
          <div className="mt-10 space-y-6 text-[19px] leading-[1.65]">{g.body.map((p, i) => <p key={i}>{p}</p>)}</div>
        </article>
        <aside className="lg:col-span-4 lg:col-start-9">
          <div className="sticky top-8 bg-sand-2 p-6 bank-sm">
            <h2 className="text-[22px] tracking-[-0.02em]">Search related listings</h2>
            <ul className="mt-4 space-y-2">
              {g.categoryIds.map((c) => (
                <li key={c}><Link className="flex items-baseline gap-3 text-[17px] hover:text-bank-ink" href={searchHref(categoryById.get(c)!.plural.toLowerCase(), { island: island?.id })}><span className="bank-bullet text-bank" aria-hidden />{categoryById.get(c)!.plural}{island ? ` on ${island.short}` : ""}</Link></li>
              ))}
            </ul>
          </div>
        </aside>
      </main>
      <SiteFooter />
    </>
  );
}
