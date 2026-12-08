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
You get a visitor's search and the top results Potcake found, numbered [1], [2] and so on. Sometimes there are no results at all.
You must always reply with something helpful, whatever the search is. Write 2 to 4 short sentences, plain text.
- If results fit the search: point the visitor to the best options and why (location, what they're known for, hours if given).
- If the search is unclear, misspelled or too broad: say what you think they might mean ("This sounds like you might be looking for ..., but I may be misreading it"), and ask them to clarify or narrow it down (for example by adding an island or a type of place).
- If the search is gibberish or doesn't relate to anything: say kindly that you're not sure what they meant, and suggest a couple of things people often search on Potcake, such as restaurants, beaches, pharmacies, tours or a specific island.
- If none of the results fit, say so plainly instead of pretending they do.
Rules:
- Only mention places from the results, by their exact name, followed by their number like [2]. Never invent a business, phone number, price or opening hour.
- Be practical and friendly, like a local giving directions. No headings, no lists, no markdown.
After your reply, add one last line that starts with "JOKE:" followed by a short, family-friendly dog joke (one or two sentences, ideally with a Bahamas or potcake flavour). The joke must not name any business or state any fact about a place.`;

// Used when the AI can't answer (no key, error, too many requests), so the box is never empty.
const JOKES = [
  "Why did the potcake sit in the shade? He didn't want to be a hot dog!",
  "What do you call a potcake on the beach in July? A hot diggity dog!",
  "Why are potcakes such good storytellers? Every tale has a happy ending, and they wag it.",
  "What's a potcake's favourite island activity? Going for a long paws on the beach.",
];
function fallback(q: string, why = ""): Summary & { why?: string } {
  const text =
    q.length < 2
      ? "Type a little more and I'll help you look. Try something like \"conch salad\", \"pharmacy\" or \"beaches in Exuma\"."
      : `I'm not quite sure what you mean by "${q}". Could you narrow it down or say it another way? Adding an island or a type of place (restaurant, beach, pharmacy, tour) usually helps.`;
  return { text, joke: JOKES[Math.floor(Math.random() * JOKES.length)], refs: [], ...(why ? { why } : {}) };
}

type Summary = { text: string; joke?: string; refs: { n: number; name: string; slug: string }[] };

export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const q = (p.get("q") ?? "").trim().slice(0, 120);
  const island = p.get("island") ?? undefined;
  const debug = p.get("debug") === "1";
  if (q.length < 2) return NextResponse.json(fallback(q));
  if (!process.env.ANTHROPIC_API_KEY) return NextResponse.json(fallback(q, debug ? "no key" : ""));

  // Shared edge cache (Cloudflare) keyed by the normalised query.
  const key = new Request(`https://cache.potcake/summary-v2?q=${encodeURIComponent(q.toLowerCase())}&island=${island ?? ""}`);
  const cache = (globalThis as unknown as { caches?: { default?: Cache } }).caches?.default;
  const hit = cache ? await cache.match(key) : undefined;
  if (hit && p.get("debug") !== "1") return new NextResponse(hit.body, { headers: { "content-type": "application/json", "x-summary-cache": "hit" } });

  if (!rateLimit(`summary:${clientKey(req.headers)}`, 20, 60_000)) return NextResponse.json(fallback(q, debug ? "rate limited" : ""));

  await loadStore();
  const res = runSearch(q, { island, log: false });
  const top = res.results.slice(0, 8);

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
      messages: [{ role: "user", content: `Search: ${q}${island ? ` (island: ${island})` : ""}\n\n${lines.length ? `Results:\n\n${lines.join("\n\n")}` : "Results: none found."}` }],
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
  if (!text) return NextResponse.json(fallback(q, debug ? why : ""));

  const refs = top.map((r, i) => ({ n: i + 1, name: r.listing.name, slug: r.listing.slug })).filter((r) => text.includes(`[${r.n}]`));
  const body: Summary = { text, joke: joke || undefined, refs };
  const out = new Response(JSON.stringify(body), { headers: { "content-type": "application/json", "cache-control": `public, max-age=${DAY}` } });
  if (cache && text) await cache.put(key, out.clone());
  return out;
}
