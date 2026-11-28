import { NextResponse, type NextRequest } from "next/server";
import { runSuggest } from "@/lib/search/service";
import { loadStoreWithLogs } from "@/lib/store";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export async function GET(req: NextRequest) {
  if (!rateLimit(`suggest:${clientKey(req.headers)}`, 240, 60_000)) return NextResponse.json({ suggestions: [] }, { status: 429 });
  await loadStoreWithLogs();
  const p = req.nextUrl.searchParams;
  const suggestions = runSuggest((p.get("q") ?? "").slice(0, 80), {
    island: p.get("island") ?? undefined,
    audience: req.cookies.get("bs_audience")?.value === "local" ? "local" : "visitor",
  });
  return NextResponse.json({ suggestions }, { headers: { "Cache-Control": "private, max-age=30" } });
}
