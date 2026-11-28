import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ResultCard from "@/components/ResultCard";
import { ask } from "@/lib/ask";
import { getAudience } from "@/lib/session";
import { displayRating } from "@/lib/repository";
import { loadStore } from "@/lib/store";
import { searchHref } from "@/lib/format";

export const metadata: Metadata = { title: "Ask The Bahamas", description: "Describe your trip or what you need in plain words and get listings to explore.", robots: { index: false } };
export const dynamic = "force-dynamic";

const EXAMPLES = [
  "I'm visiting Nassau for two days. I'd like local food, beaches, and activities that aren't too expensive.",
  "What can I do with my children in Exuma?",
  "My car broke down in Eleuthera and I need a mechanic",
  "I have three hours in Nassau and want something fun to do",
];

export default async function AskPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  await loadStore();
  const audience = await getAudience();
  const answer = q.trim() ? ask(q, audience) : null;

  return (
    <>
      <SiteHeader tone="dark" />
      <main id="main">
        <section className="bg-ocean pb-16 pt-10 text-sand">
          <div className="frame grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h1 className="text-[clamp(48px,6vw,104px)] leading-[0.92]">Ask The Bahamas</h1>
              <p className="mt-6 max-w-md text-lead">Describe your trip or what you need, the way you'd ask a friend. Every answer comes from listings and guides on Bahamas Search.</p>
            </div>
            <form action="/ask" method="get" className="lg:col-span-7">
              <label htmlFor="ask-q" className="sr-only">
                Your question
              </label>
              <textarea id="ask-q" name="q" rows={4} defaultValue={q} required maxLength={400} placeholder={EXAMPLES[0]} className="w-full bg-paper p-5 text-[19px] text-ink placeholder:text-muted focus:outline-none focus-visible:outline-3 focus-visible:outline-bank bank-sm" />
              <div className="mt-3 flex flex-wrap items-center gap-4">
                <button className="btn btn-primary">Ask</button>
                <span className="text-small text-bank-2">Up to 400 characters.</span>
              </div>
              {!answer && (
                <div className="mt-8">
                  <p className="text-[16px] text-bank-2">Or try one of these</p>
                  <ul className="mt-3 space-y-2">
                    {EXAMPLES.map((e) => (
                      <li key={e}>
                        <Link href={`/ask?q=${encodeURIComponent(e)}`} className="link text-[17px] hover:text-bank-2">
                          {e}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </form>
          </div>
        </section>

        {answer && (
          <section className="frame pb-24 pt-14" aria-labelledby="answer-h">
            <h2 id="answer-h" className="max-w-[28ch] text-[clamp(28px,3vw,44px)] leading-[1.05]">
              {answer.summary}
            </h2>
            {answer.notes.length > 0 && (
              <ul className="mt-5 space-y-1 text-[17px] text-muted">
                {answer.notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            )}
            <div className="mt-12 grid gap-14 lg:grid-cols-2">
              {answer.sections.map((s) => (
                <div key={s.title}>
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="text-[28px] tracking-[-0.03em]">{s.title}</h3>
                    <Link href={searchHref(s.q, { island: s.island })} className="link text-[15px]">
                      See all
                    </Link>
                  </div>
                  {s.empty && <p className="mt-3 text-[17px]">{s.empty} <Link href={searchHref(s.q, { island: s.island })} className="link">See the closest alternatives</Link>.</p>}
                  {s.items.map((r) => (
                    <ResultCard key={r.listing.id} l={r.listing} open={r.open} rating={displayRating(r.listing)} />
                  ))}
                </div>
              ))}
            </div>
            <p className="mt-14 bg-sand-2 px-5 py-4 text-[16px]">Suggestions come only from listings and guides indexed on Bahamas Search, ranked the same way as search. Sponsored placements are never included here.</p>
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
