"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

// The Potcake summary (AI) box above the results. Loads after the page so search stays fast;
// always shows a reply, even for unclear searches or when the AI is unavailable.
type Ref = { n: number; name: string; slug: string };
// Shown if the summary can't be loaded at all, so the box always says something.
const OFFLINE = "I couldn't put a summary together just now. Have a look at the results below, or try your search again in a moment.";

export default function SearchSummary({ q, island }: { q: string; island?: string }) {
  const [state, setState] = useState<{ loading: boolean; text: string; joke: string; refs: Ref[] }>({ loading: true, text: "", joke: "", refs: [] });

  useEffect(() => {
    let live = true;
    setState({ loading: true, text: "", joke: "", refs: [] });
    const p = new URLSearchParams({ q });
    if (island) p.set("island", island);
    fetch(`/api/summary?${p}`)
      .then((r): Promise<{ text?: string; joke?: string; refs?: Ref[] }> => (r.ok ? r.json() : Promise.resolve({})))
      .catch((): { text?: string; joke?: string; refs?: Ref[] } => ({}))
      .then((d) => live && setState({ loading: false, text: d.text || OFFLINE, joke: d.text ? (d.joke ?? "") : "", refs: d.refs ?? [] }));
    return () => {
      live = false;
    };
  }, [q, island]);

  // Turn "[2]" markers into links to the listing.
  const bySlug = new Map(state.refs.map((r) => [r.n, r]));
  const parts = state.text.split(/(\[\d+\])/g).map((part, i) => {
    const m = part.match(/^\[(\d+)\]$/);
    const ref = m ? bySlug.get(Number(m[1])) : undefined;
    if (m && ref) return null;
    if (m) return null;
    // Link the business name that precedes a marker.
    const next = state.text.split(/(\[\d+\])/g)[i + 1]?.match(/^\[(\d+)\]$/);
    const r = next ? bySlug.get(Number(next[1])) : undefined;
    if (r && part.includes(r.name)) {
      const at = part.lastIndexOf(r.name);
      return (
        <span key={i}>
          {part.slice(0, at)}
          <Link href={`/business/${r.slug}`} className="link font-medium">
            {r.name}
          </Link>
          {part.slice(at + r.name.length)}
        </span>
      );
    }
    return <span key={i}>{part}</span>;
  });

  return (
    <section aria-label="Potcake summary" className="mt-6 rounded-2xl bg-sand-2 px-5 py-4">
      <p className="text-small font-semibold text-muted">Potcake summary</p>
      {state.loading ? (
        <div className="mt-2 space-y-2" aria-busy="true">
          <div className="h-3 w-11/12 animate-pulse rounded bg-sand-3" />
          <div className="h-3 w-4/5 animate-pulse rounded bg-sand-3" />
        </div>
      ) : (
        <>
          <p className="mt-1 text-[16px] leading-relaxed">{parts}</p>
          {state.joke && <p className="mt-2 text-[15px] italic">🐾 {state.joke}</p>}
          <p className="mt-2 text-small text-muted">Written by AI from the results below. Check details with the business before you go.</p>
        </>
      )}
    </section>
  );
}
