import { NextResponse, type NextRequest } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { runSearch } from "@/lib/search/service";
import { loadStore } from "@/lib/store";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { categoryName, placeLine } from "@/lib/format";
import { formatTime } from "@/lib/search/hours";

// Potcake summary (AI) for a search: a few sentences pointing people to the best matches.
// Grounded: Claude sees only the top results we found and may name nothing else.
// Answers are cached per query + island for a day, so repeat searches are free.

const MODEL = "claude-haiku-5-5";
const DAY = 24 * 60 * 60;

const SYSTEM = `You are the search assistant for Potcake, a directory of businesses and places in The Bahamas.
You get a visitor's search and the top results Potcake found, numbered [1], [2] and so on.
Write 2 to 4 short sentences, plain text, that point the visitor to the best options for what they searched and why (location, what they're known for, hours if given).
Rules:
- Only mention places from the results, by their exact name, followed by their number like [2]. Never invent a business, phone number, price or opening hour.
- If none of the results fit the search, say so in one sentence and suggest a better thing to search for.
- Be practical and friendly, like a local giving directions. No headings, no lists, no markdown.
After the summary, add one last line that starts with "JOKE:" followed by a short, family-friendly dog joke (one or two sentences, ideally with a Bahamas or potcake flavour). The joke must not name any business or state any fact about a place.`;

type Summary = { text: string; joke?: string; refs: { n: number; name: string; slug: string }[] };

export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const q = (p.get("q") ?? "").trim().slice(0, 120);
  const island = p.get("island") ?? undefined;
  if (q.length < 2) return NextResponse.json({ text: "" });
  if (!process.env.ANTHROPIC_API_KEY) return NextResponse.json(p.get("debug") === "1" ? { text: "", why: "no key" } : { text: "" });

  // Shared edge cache (Cloudflare) keyed by the normalised query.
  const key = new Request(`https://cache.potcake/summary-v2?q=${encodeURIComponent(q.toLowerCase())}&island=${island ?? ""}`);
  const cache = (globalThis as unknown as { caches?: { default?: Cache } }).caches?.default;
  const hit = cache ? await cache.match(key) : undefined;
  if (hit && p.get("debug") !== "1") return new NextResponse(hit.body, { headers: { "content-type": "application/json", "x-summary-cache": "hit" } });

  if (!rateLimit(`summary:${clientKey(req.headers)}`, 20, 60_000)) return NextResponse.json({ text: "" }, { status: 429 });

  await loadStore();
  const res = runSearch(q, { island, log: false });
  const top = res.results.slice(0, 8);
  if (!top.length) return NextResponse.json({ text: "" });

  const lines = top.map((r, i) => {
    const l = r.listing;
    const today = (l.hours as Record<number, { open: string; close: string } | null> | undefined)?.[new Date().getDay()];
    const bits = [
      `[${i + 1}] ${l.name}`,
      `${categoryName(l.categoryId)} · ${placeLine(l)}`,
      l.description,
      l.tags?.length ? `Tags: ${l.tags.slice(0, 6).join(", ")}` : "",
      today ? `Today's listed hours: ${formatTime(today.open)}–${formatTime(today.close)}` : "",
    ];
    return bits.filter(Boolean).join("\n");
  });

  let text = "";
  let why = "";
  try {
    const client = new Anthropic();
    const msg = await client.messages.create({
      model: MODEL,
      max_tokens: 400,
      thinking: { type: "disabled" },
      output_config: { effort: "low" },
      system: SYSTEM,
      messages: [{ role: "user", content: `Search: ${q}${island ? ` (island: ${island})` : ""}\n\nResults:\n\n${lines.join("\n\n")}` }],
    });
    if (msg.stop_reason !== "refusal") text = msg.content.map((b) => (b.type === "text" ? b.text : "")).join("").trim();
    else why = "refusal";
    if (!text && !why) why = `empty (${msg.stop_reason})`;
  } catch (e) {
    why = e instanceof Anthropic.APIError ? `api ${e.status}: ${String(e.message).slice(0, 160)}` : `error: ${String(e).slice(0, 160)}`;
    console.error("summary failed", why);
  }
  // Split off the dog joke so it shows on its own line, apart from the facts.
  let joke = "";
  const j = text.match(/\n?\s*JOKE:\s*([\s\S]+)$/i);
  if (j) {
    joke = j[1].trim();
    text = text.slice(0, j.index).trim();
  }
  if (!text) return NextResponse.json(p.get("debug") === "1" ? { text: "", why } : { text: "" });

  const refs = top.map((r, i) => ({ n: i + 1, name: r.listing.name, slug: r.listing.slug })).filter((r) => text.includes(`[${r.n}]`));
  const body: Summary = { text, joke: joke || undefined, refs };
  const out = new Response(JSON.stringify(body), { headers: { "content-type": "application/json", "cache-control": `public, max-age=${DAY}` } });
  if (cache && text) await cache.put(key, out.clone());
  return out;
}
