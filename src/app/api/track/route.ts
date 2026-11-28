import { NextResponse, type NextRequest } from "next/server";
import { flushStore, insert, loadStore } from "@/lib/store";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { listingById } from "@/lib/repository";

// Click tracking for owner analytics: call / website / directions / view.
export async function POST(req: NextRequest) {
  if (!rateLimit(`track:${clientKey(req.headers)}`, 120, 60_000)) return new NextResponse(null, { status: 204 });
  try {
    await loadStore();
    const body = JSON.parse(await req.text()) as { listingId?: string; kind?: string };
    if (body.listingId && listingById(body.listingId) && ["call", "website", "directions", "view"].includes(body.kind ?? "")) {
      insert("events", { listingId: body.listingId, kind: body.kind, at: new Date().toISOString() });
      await flushStore();
    }
  } catch {
    /* ignore malformed beacons */
  }
  return new NextResponse(null, { status: 204 });
}
