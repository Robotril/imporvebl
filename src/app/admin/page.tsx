import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import ImportForm from "@/components/ImportForm";
import { requireRole } from "@/lib/session";
import { loadStoreWithLogs, read } from "@/lib/store";
import { allListings, listingById } from "@/lib/repository";
import { coverageMatrix, searchAnalytics, staleListings } from "@/lib/analytics";
import { approveSubmission, dismissReport, markReportFixed, publishReview, rejectSubmission, removeReview, setListingAdmin, signOut } from "@/app/actions";
import { categories } from "@/lib/data/categories";
import { islandById, islands } from "@/lib/data/islands";
import { categoryName, placeLine, searchHref } from "@/lib/format";
import type { Report, Review, Submission } from "@/lib/types";

export const metadata = { title: "Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

const TABS = [
  ["search", "Search quality"],
  ["queue", "Submissions"],
  ["reviews", "Reviews"],
  ["reports", "Reports"],
  ["listings", "Listings"],
  ["taxonomy", "Categories & islands"],
  ["import", "Import"],
] as const;

const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default async function Admin({ searchParams }: { searchParams: Promise<{ tab?: string; q?: string }> }) {
  const s = await requireRole("admin", "/admin");
  const sp = await searchParams;
  await loadStoreWithLogs();
  const tab = TABS.some(([t]) => t === sp.tab) ? sp.tab! : "search";
  const subs = read<Submission>("submissions");
  const reviews = read<Review & { flagged?: boolean; email?: string; receiptOffered?: boolean }>("reviews");
  const reports = read<Report>("reports");
  const counts: Record<string, number> = {
    queue: subs.filter((x) => x.status === "pending").length,
    reviews: reviews.filter((x) => x.status === "pending").length,
    reports: reports.filter((x) => x.status === "open").length,
  };

  return (
    <>
      <SiteHeader />
      <main id="main" className="frame pb-24 pt-6" data-ui>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[15px] text-muted">Administrator · {s.email}</p>
            <h1 className="mt-1 text-[clamp(34px,3.6vw,56px)] leading-[1]">Admin</h1>
          </div>
          <form action={signOut}>
            <button className="btn btn-quiet">Sign out</button>
          </form>
        </div>
        <nav aria-label="Admin sections" className="no-scrollbar mt-6 flex gap-1 overflow-x-auto">
          {TABS.map(([t, label]) => (
            <Link key={t} href={`/admin?tab=${t}`} aria-current={t === tab ? "page" : undefined} className={`flex-none px-4 py-2.5 text-[15px] font-medium ${t === tab ? "bg-ocean text-ink" : "bg-sand-2 hover:bg-sand-3"}`}>
              {label}
              {counts[t] ? <span className="ml-2 bg-gold px-1.5 text-ocean tabular">{counts[t]}</span> : null}
            </Link>
          ))}
        </nav>
        <div className="mt-8">
          {tab === "search" && <SearchQuality />}
          {tab === "queue" && <Queue subs={subs} />}
          {tab === "reviews" && <Reviews reviews={reviews} />}
          {tab === "reports" && <Reports reports={reports} />}
          {tab === "listings" && <Listings q={sp.q} />}
          {tab === "taxonomy" && <Taxonomy />}
          {tab === "import" && (
            <Panel title="Import researched listings" note="Each listing goes into the Submissions queue for review. Use facts from the business's own website or official sources only, and record the source on each item.">
              <ImportForm />
            </Panel>
          )}
        </div>
      </main>
    </>
  );
}

function Panel({ title, children, note }: { title: string; children: React.ReactNode; note?: string }) {
  return (
    <section className="bg-paper p-5 md:p-6">
      <h2 className="text-[20px] tracking-[-0.02em]">{title}</h2>
      {note && <p className="mt-1 text-small text-muted">{note}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function QueryTable({ rows, empty }: { rows: { q: string; n: number; island?: string; layer: string; total: number }[]; empty: string }) {
  if (!rows.length) return <p className="text-[15px] text-muted">{empty}</p>;
  return (
    <table className="w-full text-[15px] tabular">
      <thead className="text-left text-small text-muted">
        <tr>
          <th className="py-1 font-medium">Search</th>
          <th className="py-1 font-medium">Island</th>
          <th className="py-1 font-medium">Answered by</th>
          <th className="py-1 text-right font-medium">Times</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={`${r.q}${r.island}`} className="even:bg-sand">
            <td className="py-1.5 pr-3">
              <Link className="hover:text-bank-ink" href={searchHref(r.q, { island: r.island })}>
                {r.q}
              </Link>
            </td>
            <td className="py-1.5 pr-3">{r.island ? islandById.get(r.island)?.short : "Any"}</td>
            <td className="py-1.5 pr-3">{r.layer}</td>
            <td className="py-1.5 text-right">{r.n}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function SearchQuality() {
  const a = searchAnalytics(30);
  const cov = coverageMatrix();
  const stale = staleListings(12);
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        {[
          ["Searches, 30 days", String(a.total)],
          ["No exact results", pct(a.zeroRate)],
          ["Fewer than 3 results", pct(a.weakRate)],
          ["Listings to re-check", String(stale.length)],
        ].map(([k, v]) => (
          <div key={k} className="bg-paper p-5">
            <p className="text-[15px] text-muted">{k}</p>
            <p className="mt-2 text-[36px] font-semibold leading-none tracking-[-0.04em] tabular">{v}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-2 lg:grid-cols-2">
        <Panel title="Searches with no exact results" note="The most useful list on this page: each one is something people want that we don't cover yet.">
          <QueryTable rows={a.zero} empty="No empty searches in the last 30 days." />
        </Panel>
        <Panel title="Coverage gaps" note="Category and island pairs that people searched for and found nothing.">
          {a.gaps.length ? (
            <table className="w-full text-[15px] tabular">
              <tbody>
                {a.gaps.map((g) => (
                  <tr key={g.category + g.island} className="even:bg-sand">
                    <td className="py-1.5">{g.category}</td>
                    <td className="py-1.5">{g.island}</td>
                    <td className="py-1.5 text-right">{g.n}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-[15px] text-muted">No gaps recorded yet.</p>
          )}
        </Panel>
        <Panel title="Weak searches" note="Fewer than three results: candidates for more listings or better synonyms.">
          <QueryTable rows={a.weak} empty="None yet." />
        </Panel>
        <Panel title="Top searches">
          <QueryTable rows={a.top} empty="No searches logged yet." />
        </Panel>
      </div>
      <Panel title="Listings per island" note="Before anyone searches: where coverage is thin. Empty cells are the next places to recruit listings.">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-[15px] tabular">
            <thead className="text-left text-small text-muted">
              <tr>
                <th className="py-1 font-medium">Island</th>
                {cov.groups.map((g) => (
                  <th key={g} className="py-1 text-right font-medium capitalize">
                    {g}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cov.rows.map((r) => (
                <tr key={r.id} className="even:bg-sand">
                  <td className="py-1.5">{r.name}</td>
                  {r.cells.map((c, i) => (
                    <td key={i} className={`py-1.5 text-right ${c === 0 ? "bg-gold-2 text-coral" : ""}`}>
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <Panel title="How searches were answered">
        <ul className="flex flex-wrap gap-x-8 gap-y-2 text-[15px]">
          {a.layers.map(([layer, n]) => (
            <li key={layer}>
              {layer}: <span className="tabular font-semibold">{n}</span>
            </li>
          ))}
          {!a.layers.length && <li className="text-muted">No data yet.</li>}
        </ul>
      </Panel>
    </div>
  );
}

function Queue({ subs }: { subs: Submission[] }) {
  const pending = subs.filter((x) => x.status === "pending").sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  if (!pending.length) return <p className="bg-paper p-6 text-[16px]">No submissions waiting. New listings, claims and owner edits appear here.</p>;
  return (
    <ul className="space-y-2">
      {pending.map((s) => {
        const target = s.listingId ? listingById(s.listingId) : undefined;
        return (
          <li key={s.id} className="bg-paper p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="text-[20px] tracking-[-0.02em]">
                {s.type === "new" ? `New listing: ${s.payload.name}` : s.type === "claim" ? `Ownership claim: ${target?.name}` : `Owner edit: ${target?.name}`}
              </h2>
              <span className="text-small text-muted">{when(s.createdAt)}</span>
            </div>
            <dl className="mt-3 grid gap-x-6 gap-y-1 text-[15px] sm:grid-cols-2">
              {s.type === "new" && (
                <>
                  <div><dt className="inline text-muted">Category: </dt><dd className="inline">{categoryName(s.payload.categoryId ?? "")}</dd></div>
                  <div><dt className="inline text-muted">Place: </dt><dd className="inline">{s.payload.settlement}, {islandById.get(s.payload.islandId)?.name}</dd></div>
                  <div className="sm:col-span-2"><dt className="inline text-muted">Description: </dt><dd className="inline">{s.payload.description}</dd></div>
                  <div><dt className="inline text-muted">Phone: </dt><dd className="inline">{s.payload.phone ?? "none"}</dd></div>
                  <div><dt className="inline text-muted">Website: </dt><dd className="inline">{s.payload.website ?? "none"}</dd></div>
                </>
              )}
              {s.type === "edit" && (
                <div className="sm:col-span-2">
                  <dt className="text-muted">Proposed changes</dt>
                  <dd className="mt-1 whitespace-pre-wrap bg-sand px-3 py-2 text-[14px]">
                    {Object.entries(s.payload)
                      .filter(([k]) => !["contactName", "contactEmail", "islandId", "settlement"].includes(k))
                      .map(([k, v]) => `${k}: ${typeof v === "object" ? JSON.stringify(v) : v}`)
                      .join("\n")}
                  </dd>
                </div>
              )}
              <div><dt className="inline text-muted">Contact: </dt><dd className="inline">{s.payload.contactName} · {s.payload.contactEmail}</dd></div>
              {s.note && <div className="sm:col-span-2"><dt className="inline text-muted">Note: </dt><dd className="inline">{s.note}</dd></div>}
            </dl>
            <form action={approveSubmission} className="mt-4 flex flex-wrap items-center gap-3">
              <input type="hidden" name="id" value={s.id} />
              {s.type === "new" && (
                <label className="flex items-center gap-2 text-[15px]">
                  <input type="checkbox" name="verified" className="h-5 w-5 accent-ocean" /> Details confirmed (mark verified)
                </label>
              )}
              <button className="btn btn-dark min-h-[42px]">Approve</button>
              <button formAction={rejectSubmission} className="btn btn-quiet min-h-[42px]">Reject</button>
            </form>
          </li>
        );
      })}
    </ul>
  );
}

function Reviews({ reviews }: { reviews: (Review & { flagged?: boolean; email?: string; receiptOffered?: boolean })[] }) {
  const pending = reviews.filter((r) => r.status === "pending");
  if (!pending.length) return <p className="bg-paper p-6 text-[16px]">No reviews waiting for moderation.</p>;
  return (
    <ul className="space-y-2">
      {pending.map((r) => (
        <li key={r.id} className={`p-5 ${r.flagged ? "bg-gold-2" : "bg-paper"}`}>
          <p className="text-[15px] text-muted">
            {listingById(r.listingId)?.name} · {r.author} ({r.email}) · {when(r.createdAt)} {r.flagged ? "· flagged: links or repeated text" : ""}
          </p>
          <p className="mt-2 text-[17px]">
            <span className="tabular font-semibold">{r.rating}/5</span> {r.title && <strong className="font-semibold">{r.title}. </strong>}
            {r.body}
          </p>
          <form action={publishReview} className="mt-3 flex flex-wrap items-center gap-3">
            <input type="hidden" name="id" value={r.id} />
            {r.receiptOffered && (
              <label className="flex items-center gap-2 text-[15px]">
                <input type="checkbox" name="verified" className="h-5 w-5 accent-ocean" /> Receipt checked (verified visit)
              </label>
            )}
            <button className="btn btn-dark min-h-[42px]">Publish</button>
            <button formAction={removeReview} className="btn btn-quiet min-h-[42px]">Remove</button>
          </form>
        </li>
      ))}
    </ul>
  );
}

const REASONS: Record<Report["reason"], string> = { closed: "Closed permanently", contact: "Wrong contact details", hours: "Wrong hours", location: "Wrong location", duplicate: "Duplicate", other: "Other" };

function Reports({ reports }: { reports: Report[] }) {
  const open = reports.filter((r) => r.status === "open");
  if (!open.length) return <p className="bg-paper p-6 text-[16px]">No open reports.</p>;
  return (
    <ul className="space-y-2">
      {open.map((r) => {
        const l = listingById(r.listingId);
        return (
          <li key={r.id} className="bg-paper p-5">
            <p className="text-[18px] font-medium">
              {REASONS[r.reason]}: {l ? <Link className="link" href={`/business/${l.slug}`}>{l.name}</Link> : r.listingId}
            </p>
            {r.details && <p className="mt-1 text-[16px]">{r.details}</p>}
            <p className="mt-1 text-small text-muted">{when(r.createdAt)}</p>
            <form action={markReportFixed} className="mt-3 flex gap-3">
              <input type="hidden" name="id" value={r.id} />
              <button className="btn btn-dark min-h-[42px]">Mark fixed</button>
              <button formAction={dismissReport} className="btn btn-quiet min-h-[42px]">Dismiss</button>
            </form>
          </li>
        );
      })}
    </ul>
  );
}

function Listings({ q }: { q?: string }) {
  const all = allListings();
  const list = (q ? all.filter((l) => l.name.toLowerCase().includes(q.toLowerCase())) : all).slice(0, 60);
  return (
    <div className="bg-paper p-5">
      <form className="flex gap-2" action="/admin">
        <input type="hidden" name="tab" value="listings" />
        <label htmlFor="lq" className="sr-only">Filter listings</label>
        <input id="lq" name="q" defaultValue={q} placeholder="Filter by name" className="field max-w-sm" />
        <button className="btn btn-quiet">Filter</button>
      </form>
      <p className="mt-3 text-small text-muted">{all.length} listings. Changing the plan only affects labelled placements; it never changes organic ranking.</p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[860px] text-[15px]">
          <thead className="text-left text-small text-muted">
            <tr>
              <th className="py-1 font-medium">Listing</th>
              <th className="py-1 font-medium">Updated</th>
              <th className="py-1 font-medium">Trust</th>
              <th className="py-1 font-medium">Plan</th>
              <th className="py-1" />
            </tr>
          </thead>
          <tbody>
            {list.map((l) => (
              <tr key={l.id} className="align-middle even:bg-sand">
                <td className="py-2 pr-3">
                  <Link href={`/business/${l.slug}`} className="font-medium hover:text-bank-ink">{l.name}</Link>
                  <span className="block text-small text-muted">{categoryName(l.categoryId)} · {placeLine(l)}</span>
                </td>
                <td className="py-2 pr-3 tabular">{l.updatedAt}</td>
                <td colSpan={3} className="py-2">
                  <form action={setListingAdmin} className="flex flex-wrap items-center gap-2">
                    <input type="hidden" name="id" value={l.id} />
                    <select name="verification" defaultValue={l.verification} aria-label={`Trust level for ${l.name}`} className="field min-h-[40px] w-auto py-1">
                      <option value="verified">Verified</option>
                      <option value="public">Public information</option>
                      <option value="community">Community</option>
                      <option value="sample">Sample</option>
                    </select>
                    <select name="tier" defaultValue={l.tier} aria-label={`Plan for ${l.name}`} className="field min-h-[40px] w-auto py-1">
                      <option value="free">Free</option>
                      <option value="featured">Featured</option>
                      <option value="premium">Premium</option>
                    </select>
                    <button className="btn btn-quiet min-h-[40px]">Save</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Taxonomy() {
  return (
    <div className="grid gap-2 lg:grid-cols-2">
      <Panel title={`${categories.length} categories`} note="Edit src/lib/data/categories.ts (or the categories table) to add synonyms. Every synonym added fixes a class of weak searches.">
        <ul className="max-h-[560px] space-y-3 overflow-auto pr-2 text-[15px]">
          {categories.map((c) => (
            <li key={c.id}>
              <p className="font-medium">{c.plural}</p>
              <p className="text-small text-muted">{c.synonyms.slice(0, 12).join(", ")}{c.synonyms.length > 12 ? "…" : ""}</p>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel title={`${islands.length} island groups`} note="Edit src/lib/data/islands.ts (or the islands table) for aliases and settlements.">
        <ul className="max-h-[560px] space-y-3 overflow-auto pr-2 text-[15px]">
          {islands.map((i) => (
            <li key={i.id}>
              <p className="font-medium">{i.name}</p>
              <p className="text-small text-muted">{i.settlements.map((s) => s.name).join(", ")}</p>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
