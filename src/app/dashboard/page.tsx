import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { EditListingForm } from "@/components/forms";
import { Notice, SponsoredLabel, TrustBadge } from "@/components/ui";
import { requireRole } from "@/lib/session";
import { listingById } from "@/lib/repository";
import { listingStats } from "@/lib/analytics";
import { loadStoreWithLogs, read } from "@/lib/store";
import { signOut } from "@/app/actions";
import { PLANS } from "@/lib/plans";
import { categoryName, placeLine } from "@/lib/format";
import type { Submission, WeeklyHours } from "@/lib/types";

export const metadata = { title: "Business dashboard", robots: { index: false } };
export const dynamic = "force-dynamic";

const D = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
function hoursText(h?: WeeklyHours) {
  if (!h) return "";
  return [1, 2, 3, 4, 5, 6, 0]
    .filter((d) => h[d as 0])
    .map((d) => `${D[d]} ${h[d as 0]!.open}-${h[d as 0]!.close}`)
    .join("; ");
}

function Bars({ data }: { data: { d: string; n: number }[] }) {
  const max = Math.max(1, ...data.map((x) => x.n));
  const w = 100 / data.length;
  return (
    <svg viewBox="0 0 100 32" preserveAspectRatio="none" className="h-32 w-full" role="img" aria-label={`Daily appearances in search over ${data.length} days, peak ${max}`}>
      {data.map((x, i) => (
        <rect key={x.d} x={i * w + w * 0.15} width={w * 0.7} y={32 - (x.n / max) * 30} height={Math.max(0.4, (x.n / max) * 30)} fill={x.n ? "#0a2c4a" : "#e1d8c7"}>
          <title>
            {x.d}: {x.n}
          </title>
        </rect>
      ))}
    </svg>
  );
}

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const s = await requireRole("owner", "/dashboard");
  const sp = await searchParams;
  await loadStoreWithLogs();
  const ids = s.listingIds;
  const id = sp.id && ids.includes(sp.id) ? sp.id : ids[0];
  const l = id ? listingById(id) : undefined;
  const pending = read<Submission>("submissions").filter((x) => x.listingId === id && x.status === "pending");

  return (
    <>
      <SiteHeader />
      <main id="main" className="frame pb-24 pt-8" data-ui>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[15px] text-muted">Signed in as {s.email}</p>
            <h1 className="mt-1 text-[clamp(34px,3.6vw,56px)] leading-[1]">Business dashboard</h1>
          </div>
          <form action={signOut}>
            <button className="btn btn-quiet">Sign out</button>
          </form>
        </div>

        {!l ? (
          <div className="mt-10 max-w-2xl bg-paper p-8">
            <h2 className="text-[26px] tracking-[-0.03em]">You don't manage a listing yet</h2>
            <p className="mt-3 text-[17px]">Find your business and choose “Is this your business?” to claim it, or add a new free listing. We'll verify you and link it to this account.</p>
            <div className="mt-6 flex gap-3">
              <Link href="/search" className="btn btn-dark">Find my business</Link>
              <Link href="/list-your-business#add" className="btn btn-quiet">Add a listing</Link>
            </div>
          </div>
        ) : (
          <DashboardBody l={l} pendingCount={pending.length} ids={ids} />
        )}
      </main>
      <SiteFooter />
    </>
  );
}

function DashboardBody({ l, pendingCount, ids }: { l: NonNullable<ReturnType<typeof listingById>>; pendingCount: number; ids: string[] }) {
  const st = listingStats(l.id, 30);
  const plan = PLANS.find((p) => p.id === l.tier)!;
  const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
  const tiles: [string, string, string][] = [
    ["Search appearances", String(st.impressions), `${st.sponsoredImpressions} in sponsored placements`],
    ["Profile views", String(st.views), `${pct(st.ctr)} of appearances`],
    ["Calls", String(st.calls), "Taps on your phone number"],
    ["Website visits", String(st.website), "Clicks to your website"],
    ["Directions", String(st.directions), "Requests for directions"],
    ["Leads per view", pct(st.actionRate), "Calls, website and directions"],
  ];
  return (
    <>
      {ids.length > 1 && (
        <nav aria-label="Your listings" className="mt-6 flex flex-wrap gap-2">
          {ids.map((i) => (
            <Link key={i} href={`/dashboard?id=${i}`} className={`px-3 py-2 text-[15px] ${i === l.id ? "bg-ocean text-sand" : "bg-sand-2"}`}>
              {listingById(i)?.name ?? i}
            </Link>
          ))}
        </nav>
      )}

      <section className="mt-8 flex flex-wrap items-center justify-between gap-4 bg-paper p-6" aria-label="Listing">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <TrustBadge l={l} />
            {l.tier !== "free" && <SponsoredLabel tier={l.tier} />}
          </div>
          <h2 className="mt-2 text-[30px] tracking-[-0.03em]">{l.name}</h2>
          <p className="text-[16px] text-muted">
            {categoryName(l.categoryId)} · {placeLine(l)}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href={`/business/${l.slug}`} className="btn btn-quiet">View public page</Link>
          {l.verification !== "verified" && <Link href={`/business/${l.slug}#claim`} className="btn btn-quiet">Request verification</Link>}
        </div>
      </section>

      {l.verification === "sample" && (
        <div className="mt-4">
          <Notice tone="warn">This demo account manages a sample listing. Figures below come from real searches and clicks on this installation.</Notice>
        </div>
      )}

      <section className="mt-10" aria-labelledby="stats-h">
        <div className="flex items-baseline justify-between">
          <h2 id="stats-h" className="text-[26px] tracking-[-0.03em]">Last 30 days</h2>
          {l.tier !== "premium" && <p className="text-small text-muted">Full analytics are part of Premium. Basic counts are free.</p>}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6">
          {tiles.map(([k, v, d]) => (
            <div key={k} className="bg-paper p-5">
              <p className="text-[15px] text-muted">{k}</p>
              <p className="mt-2 text-[36px] font-semibold leading-none tracking-[-0.04em] tabular">{v}</p>
              <p className="mt-2 text-small text-muted">{d}</p>
            </div>
          ))}
        </div>
        <div className="mt-2 grid gap-2 lg:grid-cols-3">
          <div className="bg-paper p-5 lg:col-span-2">
            <p className="text-[15px] font-medium">Search appearances per day</p>
            <div className="mt-4">
              <Bars data={st.daily} />
            </div>
          </div>
          <div className="bg-paper p-5">
            <p className="text-[15px] font-medium">Searches that showed you</p>
            {st.topQueries.length ? (
              <table className="mt-3 w-full text-[15px] tabular">
                <tbody>
                  {st.topQueries.map(([q, n]) => (
                    <tr key={q}>
                      <td className="py-1 pr-3">{q}</td>
                      <td className="py-1 text-right">{n}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="mt-3 text-[15px] text-muted">No searches have shown this listing yet.</p>
            )}
          </div>
        </div>
      </section>

      <section className="mt-12 grid gap-8 lg:grid-cols-12" aria-labelledby="edit-h">
        <div className="bg-paper p-6 md:p-8 lg:col-span-8">
          <h2 id="edit-h" className="text-[26px] tracking-[-0.03em]">Edit your listing</h2>
          <p className="mt-1 text-[16px] text-muted">Changes are checked before they go live.{pendingCount ? ` ${pendingCount} change${pendingCount > 1 ? "s" : ""} waiting for review.` : ""}</p>
          <div className="mt-6">
            <EditListingForm listing={{ id: l.id, description: l.description, phone: l.phone, website: l.website, services: l.services, offer: l.offer, hoursText: hoursText(l.hours), canOffer: l.tier !== "free" }} />
          </div>
        </div>
        <div className="space-y-2 lg:col-span-4">
          <div className="bg-paper p-6">
            <h2 className="text-[22px] tracking-[-0.02em]">Photos</h2>
            <p className="mt-2 text-[16px]">{l.tier === "free" ? "Logo and photos come with Featured and Premium." : "Photo upload needs storage configured (Supabase Storage or S3). See the README."}</p>
          </div>
          <div className="bg-paper p-6">
            <h2 className="text-[22px] tracking-[-0.02em]">Subscription</h2>
            <p className="mt-2 text-[17px]">
              Current plan: <strong className="font-semibold">{plan.name}</strong> {plan.price ? `· $${plan.price} ${plan.period}` : ""}
            </p>
            <ul className="mt-3 space-y-1 text-[15px]">
              {plan.includes.slice(0, 3).map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <Link href="/list-your-business#plans" className="btn btn-dark mt-5">
              {l.tier === "premium" ? "Manage plan" : "Upgrade"}
            </Link>
            <p className="hint">Online payment is not connected yet. Upgrades are confirmed by our team until Stripe is configured.</p>
          </div>
        </div>
      </section>
    </>
  );
}
