"use server";

import crypto from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { flushStore, insert, loadStore, read, update } from "@/lib/store";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { editSubmission, fieldErrors, listingSubmission, reportSubmission, reviewSubmission, type FieldErrors } from "@/lib/validation";
import { clearSession, getSession, requireRole, setSession, type Role } from "@/lib/session";
import { allListings, listingById } from "@/lib/repository";
import { slugify } from "@/lib/data/places";
import { islandById } from "@/lib/data/islands";
import type { Listing, ListingTier, Report, Review, Submission, Verification, WeeklyHours } from "@/lib/types";

export interface FormState {
  ok?: boolean;
  message?: string;
  errors?: FieldErrors;
  values?: Record<string, string>;
}

const values = (fd: FormData) => Object.fromEntries([...fd.entries()].filter(([, v]) => typeof v === "string")) as Record<string, string>;

async function limited(bucket: string, n: number, ms: number) {
  const h = await headers();
  return !rateLimit(`${bucket}:${clientKey(h)}`, n, ms);
}

// ── Public forms ──────────────────────────────────────────────────────────

export async function submitListing(_: FormState, fd: FormData): Promise<FormState> {
  await loadStore();
  try {
  if (await limited("listing", 5, 3600_000)) return { message: "Too many submissions from this connection. Try again later.", values: values(fd) };
  const parsed = listingSubmission.safeParse({ ...values(fd), mobile: fd.get("mobile") === "on", agree: fd.get("agree") === "on" ? true : undefined });
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values: values(fd), message: "Please fix the highlighted fields." };
  const d = parsed.data;
  const dup = allListings().find((l) => slugify(l.name) === slugify(d.name) && l.locations[0]?.islandId === d.islandId);
  insert<Omit<Submission, "id"> & { id?: string }>("submissions", {
    type: "new",
    payload: {
      name: d.name,
      categoryId: d.categoryId,
      description: d.description,
      services: d.services?.split(",").map((s) => s.trim()).filter(Boolean),
      phone: d.phone,
      email: d.email,
      website: d.website,
      mobile: d.mobile,
      islandId: d.islandId,
      settlement: d.settlement,
      locations: [{ id: "new", islandId: d.islandId, settlement: d.settlement, address: d.address, lat: islandById.get(d.islandId)!.lat, lng: islandById.get(d.islandId)!.lng }],
      contactName: d.contactName,
      contactEmail: d.contactEmail,
    },
    status: "pending",
    createdAt: new Date().toISOString(),
    note: [`Submitted by ${d.relationship}.`, dup ? `Possible duplicate of ${dup.name} (${dup.id}).` : ""].filter(Boolean).join(" "),
  });
  return { ok: true, message: `Thanks. ${d.name} is in our review queue. We check every new listing before it appears in search, usually within two working days, and we'll email ${d.contactEmail}.` };
  } finally {
    await flushStore();
  }
}

export async function submitReview(_: FormState, fd: FormData): Promise<FormState> {
  await loadStore();
  try {
  if (await limited("review", 5, 3600_000)) return { message: "Too many reviews from this connection. Try again later." };
  const session = await getSession();
  if (!session) return { message: "Please sign in to write a review. It helps us keep reviews honest." };
  const parsed = reviewSubmission.safeParse({ ...values(fd), receipt: fd.get("receipt") === "on" });
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values: values(fd) };
  const d = parsed.data;
  if (d.website) return { ok: true, message: "Thanks for your review." }; // honeypot: silently drop
  if (!listingById(d.listingId)) return { message: "That listing no longer exists." };
  const recent = read<Review & { email?: string }>("reviews").find((r) => r.listingId === d.listingId && r.email === session.email && Date.now() - Date.parse(r.createdAt) < 30 * 86400_000);
  if (recent) return { message: "You've already reviewed this business in the last 30 days." };
  const links = (d.body.match(/https?:\/\//g) ?? []).length;
  insert("reviews", {
    listingId: d.listingId,
    author: d.author,
    email: session.email,
    rating: d.rating,
    title: d.title,
    body: d.body,
    visitedOn: d.visitedOn,
    verifiedVisit: false,
    receiptOffered: Boolean(d.receipt),
    flagged: links > 0 || /(.)\1{6,}/.test(d.body),
    status: "pending",
    createdAt: new Date().toISOString(),
  });
  return { ok: true, message: "Thanks. Your review will appear after a quick moderation check." };
  } finally {
    await flushStore();
  }
}

export async function submitReport(_: FormState, fd: FormData): Promise<FormState> {
  await loadStore();
  try {
  if (await limited("report", 10, 3600_000)) return { message: "Too many reports from this connection. Try again later." };
  const parsed = reportSubmission.safeParse(values(fd));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  insert<Omit<Report, "id"> & { id?: string }>("reports", { ...parsed.data, status: "open", createdAt: new Date().toISOString() });
  return { ok: true, message: "Thank you. We'll check this and correct the listing if needed." };
  } finally {
    await flushStore();
  }
}

export async function claimListing(_: FormState, fd: FormData): Promise<FormState> {
  await loadStore();
  try {
  if (await limited("claim", 5, 3600_000)) return { message: "Too many requests. Try again later." };
  const v = values(fd);
  const errors: FieldErrors = {};
  if (!v.contactName || v.contactName.trim().length < 2) errors.contactName = "Enter your name.";
  if (!/^\S+@\S+\.\S+$/.test(v.contactEmail ?? "")) errors.contactEmail = "Enter a valid email.";
  if (!v.role) errors.role = "Tell us your role at the business.";
  if (Object.keys(errors).length) return { errors, values: v };
  const l = listingById(v.listingId);
  if (!l) return { message: "Listing not found." };
  insert<Omit<Submission, "id"> & { id?: string }>("submissions", {
    type: "claim",
    listingId: l.id,
    payload: { contactName: v.contactName, contactEmail: v.contactEmail, islandId: l.locations[0]?.islandId ?? "", settlement: l.locations[0]?.settlement ?? "" },
    status: "pending",
    createdAt: new Date().toISOString(),
    note: `Role: ${v.role}. Evidence: ${v.evidence || "none given"}`,
  });
  return { ok: true, message: `Request received. We'll verify your connection to ${l.name} (usually by calling the listed number or checking your business licence) and email you.` };
  } finally {
    await flushStore();
  }
}

// ── Sign in (demo) ────────────────────────────────────────────────────────

export async function signIn(_: FormState, fd: FormData): Promise<FormState> {
  await loadStore();
  try {
  const v = values(fd);
  const email = (v.email ?? "").trim().toLowerCase();
  const role = (["member", "owner", "admin"].includes(v.role) ? v.role : "member") as Role;
  if (!/^\S+@\S+\.\S+$/.test(email)) return { errors: { email: "Enter a valid email." }, values: v };
  if (role === "admin") {
    const code = process.env.ADMIN_PASSCODE;
    if (!code && process.env.NODE_ENV === "production") return { errors: { passcode: "Admin sign-in is disabled until ADMIN_PASSCODE is set on the server." }, values: v };
    if (code && v.passcode !== code) return { errors: { passcode: "That passcode is not correct." }, values: v };
  }
  const users = read<{ id: string; email: string; listingIds: string[] }>("users");
  const known = users.find((u) => u.email === email);
  // Demo convenience: a new owner manages the first sample listing so the dashboard has data.
  const listingIds = known?.listingIds ?? (role === "owner" ? ["sample-001"] : []);
  await setSession({ email, name: email.split("@")[0], role, listingIds });
  redirect(v.next && v.next.startsWith("/") ? v.next : role === "admin" ? "/admin" : role === "owner" ? "/dashboard" : "/");
  } finally {
    await flushStore();
  }
}

export async function signOut() {
  await loadStore();
  try {
  await clearSession();
  redirect("/");
  } finally {
    await flushStore();
  }
}

// ── Owner ────────────────────────────────────────────────────────────────

function parseHours(text?: string): WeeklyHours | undefined {
  // "Mon-Fri 08:00-17:00; Sat 09:00-13:00"
  if (!text) return undefined;
  const days = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  const out: WeeklyHours = {};
  for (const part of text.split(/[;\n]/)) {
    const m = part.trim().toLowerCase().match(/^([a-z]{3})(?:\s*-\s*([a-z]{3}))?\s+(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})$/);
    if (!m) continue;
    const a = days.indexOf(m[1]);
    const b = m[2] ? days.indexOf(m[2]) : a;
    if (a < 0 || b < 0) continue;
    for (let i = a; ; i = (i + 1) % 7) {
      out[i as 0] = { open: m[3].padStart(5, "0"), close: m[4].padStart(5, "0") };
      if (i === b) break;
    }
  }
  return Object.keys(out).length ? out : undefined;
}

export async function submitEdit(_: FormState, fd: FormData): Promise<FormState> {
  await loadStore();
  try {
  const s = await requireRole("owner", "/dashboard");
  const parsed = editSubmission.safeParse(values(fd));
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values: values(fd) };
  const d = parsed.data;
  if (!s.listingIds.includes(d.listingId) && s.role !== "admin") return { message: "You don't manage this listing." };
  const l = listingById(d.listingId)!;
  const hours = parseHours(d.hours);
  if (d.hours && !hours) return { errors: { hours: "Use the format: Mon-Fri 08:00-17:00; Sat 09:00-13:00" }, values: values(fd) };
  insert<Omit<Submission, "id"> & { id?: string }>("submissions", {
    type: "edit",
    listingId: d.listingId,
    payload: {
      description: d.description,
      phone: d.phone,
      website: d.website,
      services: d.services?.split(",").map((x) => x.trim()).filter(Boolean),
      offer: d.offer || undefined,
      ...(hours ? { hours, hoursVerified: true } : {}),
      contactName: s.name,
      contactEmail: s.email,
      islandId: l.locations[0]?.islandId ?? "",
      settlement: l.locations[0]?.settlement ?? "",
    },
    status: "pending",
    createdAt: new Date().toISOString(),
  });
  return { ok: true, message: "Changes sent for review. They usually go live within one working day." };
  } finally {
    await flushStore();
  }
}

// ── Admin ────────────────────────────────────────────────────────────────

export async function moderateSubmission(fd: FormData) {
  await loadStore();
  try {
  await requireRole("admin", "/admin");
  const id = String(fd.get("id"));
  const decision = String(fd.get("decision"));
  const sub = read<Submission>("submissions").find((x) => x.id === id);
  if (!sub || sub.status !== "pending") return;
  if (decision === "approve") {
    if (sub.type === "new") {
      const p = sub.payload;
      const base = slugify(p.name ?? "listing");
      const taken = new Set(allListings().map((l) => l.slug));
      let slug = base;
      for (let i = 2; taken.has(slug); i++) slug = `${base}-${i}`;
      const listing: Listing = {
        id: `l-${crypto.randomUUID().slice(0, 8)}`,
        slug,
        kind: "business",
        name: p.name!,
        categoryId: p.categoryId!,
        subcategories: p.subcategories,
        description: p.description!,
        services: p.services,
        tags: p.tags,
        amenities: p.amenities,
        locations: p.locations ?? [],
        servesIslands: p.servesIslands,
        mobile: p.mobile,
        phone: p.phone,
        email: p.email,
        website: p.website,
        hours: p.hours,
        hoursVerified: false, // hours copied from a website are shown, but don't drive "open now" until confirmed
        priceLevel: p.priceLevel,
        verification: fd.get("verified") === "on" ? "verified" : "community",
        tier: "free",
        updatedAt: new Date().toISOString().slice(0, 10),
        source: p.source ?? `Submitted by ${p.contactName}`,
      };
      insert("listings", listing);
    } else if (sub.type === "edit" && sub.listingId) {
      const { contactName: _a, contactEmail: _b, islandId: _c, settlement: _d, ...patch } = sub.payload;
      void _a; void _b; void _c; void _d;
      const existing = read<{ id: string; patch: Partial<Listing> }>("overrides").find((o) => o.id === sub.listingId);
      const merged = { ...(existing?.patch ?? {}), ...patch, updatedAt: new Date().toISOString().slice(0, 10) };
      if (existing) update("overrides", sub.listingId, { patch: merged });
      else insert("overrides", { id: sub.listingId, patch: merged });
    } else if (sub.type === "claim" && sub.listingId) {
      const users = read<{ id: string; email: string; listingIds: string[] }>("users");
      const u = users.find((x) => x.email === sub.payload.contactEmail.toLowerCase());
      if (u) update("users", u.id, { listingIds: [...new Set([...u.listingIds, sub.listingId])] });
      else insert("users", { email: sub.payload.contactEmail.toLowerCase(), listingIds: [sub.listingId] });
    }
  }
  update<Submission>("submissions", id, { status: decision === "approve" ? "approved" : "rejected" });
  revalidatePath("/admin");
  } finally {
    await flushStore();
  }
}

export async function moderateReview(fd: FormData) {
  await loadStore();
  try {
  await requireRole("admin", "/admin");
  const status = fd.get("decision") === "approve" ? "approved" : "rejected";
  update<Review>("reviews", String(fd.get("id")), { status, verifiedVisit: fd.get("verified") === "on" });
  revalidatePath("/admin");
  } finally {
    await flushStore();
  }
}

export async function resolveReport(fd: FormData) {
  await loadStore();
  try {
  await requireRole("admin", "/admin");
  update<Report>("reports", String(fd.get("id")), { status: fd.get("decision") === "resolve" ? "resolved" : "dismissed" });
  revalidatePath("/admin");
  } finally {
    await flushStore();
  }
}

export async function setListingAdmin(fd: FormData) {
  await loadStore();
  try {
  await requireRole("admin", "/admin");
  const id = String(fd.get("id"));
  const patch: Partial<Listing> = {};
  const tier = fd.get("tier");
  const v = fd.get("verification");
  if (tier && ["free", "featured", "premium"].includes(String(tier))) patch.tier = tier as ListingTier;
  if (v && ["verified", "public", "community", "sample"].includes(String(v))) patch.verification = v as Verification;
  const existing = read<{ id: string; patch: Partial<Listing> }>("overrides").find((o) => o.id === id);
  if (existing) update("overrides", id, { patch: { ...existing.patch, ...patch } });
  else insert("overrides", { id, patch });
  revalidatePath("/admin");
  } finally {
    await flushStore();
  }
}

// One action per button: a submit button's name/value is not reliably passed
// to a server action, so each decision has its own entry point.
const withDecision = (fn: (fd: FormData) => Promise<void>, decision: string) => async (fd: FormData) => {
  fd.set("decision", decision);
  await fn(fd);
};
export async function approveSubmission(fd: FormData) {
  await loadStore();
  try {
  await withDecision(moderateSubmission, "approve")(fd);
  } finally {
    await flushStore();
  }
}
export async function rejectSubmission(fd: FormData) {
  await loadStore();
  try {
  await withDecision(moderateSubmission, "reject")(fd);
  } finally {
    await flushStore();
  }
}
export async function publishReview(fd: FormData) {
  await loadStore();
  try {
  await withDecision(moderateReview, "approve")(fd);
  } finally {
    await flushStore();
  }
}
export async function removeReview(fd: FormData) {
  await loadStore();
  try {
  await withDecision(moderateReview, "reject")(fd);
  } finally {
    await flushStore();
  }
}
export async function markReportFixed(fd: FormData) {
  await loadStore();
  try {
  await withDecision(resolveReport, "resolve")(fd);
  } finally {
    await flushStore();
  }
}
export async function dismissReport(fd: FormData) {
  await loadStore();
  try {
  await withDecision(resolveReport, "dismiss")(fd);
  } finally {
    await flushStore();
  }
}


// ── Admin bulk import (research batches → approval queue) ─────────────────
export interface ImportState {
  ok?: boolean;
  message?: string;
}

/** Each item lands in the Submissions queue as a "new" listing; nothing is published until approved. */
export async function importListings(_: ImportState, fd: FormData): Promise<ImportState> {
  await loadStore();
  try {
    await requireRole("admin", "/admin");
    let items: unknown;
    try {
      items = JSON.parse(String(fd.get("json") ?? ""));
    } catch {
      return { message: "That isn't valid JSON. Paste an array of listings." };
    }
    if (!Array.isArray(items) || !items.length) return { message: "Paste a JSON array with at least one listing." };
    // Update mode: [{ "match": { "name": "...", "islandId": "..." }, "patch": { photo, photoCredit, longDescription } }]
    // Applies admin overrides to listings that are already published.
    if ((items as Record<string, unknown>[]).every((x) => x && typeof x === "object" && "match" in x && "patch" in x)) {
      const ALLOWED = new Set(["photo", "photoCredit", "longDescription", "subcategories", "name", "description", "phone", "email", "website", "source", "tags", "services"]);
      // Structured fields, checked for shape before they're accepted.
      const okLocations = (v: unknown) => Array.isArray(v) && v.length > 0 && v.every((x) => x && typeof x === "object" && typeof (x as Record<string, unknown>).islandId === "string" && typeof (x as Record<string, unknown>).lat === "number" && typeof (x as Record<string, unknown>).lng === "number");
      const okHours = (v: unknown) => v === null || (!!v && typeof v === "object" && Object.values(v as object).every((d) => d === null || (d && typeof d.open === "string" && typeof d.close === "string")));
      const byKey = new Map(allListings().map((l) => [`${slugify(l.name)}|${l.locations[0]?.islandId}`, l]));
      const overrides = read<{ id: string; patch: Partial<Listing> }>("overrides");
      let updated = 0;
      const missing: string[] = [];
      for (const raw of items as { match: { name?: string; islandId?: string }; patch: Record<string, unknown> }[]) {
        const l = byKey.get(`${slugify(String(raw.match?.name ?? ""))}|${raw.match?.islandId ?? ""}`);
        if (!l) {
          missing.push(String(raw.match?.name ?? "(no name)"));
          continue;
        }
        const patch: Partial<Listing> = {};
        for (const [k, v] of Object.entries(raw.patch ?? {})) if (ALLOWED.has(k) && (typeof v === "string" || v === null || (Array.isArray(v) && v.every((x) => typeof x === "string")))) (patch as Record<string, unknown>)[k] = v ?? undefined;
        if (okLocations(raw.patch?.locations)) patch.locations = raw.patch.locations as Listing["locations"];
        if ("hours" in (raw.patch ?? {}) && okHours(raw.patch.hours)) patch.hours = (raw.patch.hours ?? undefined) as Listing["hours"];
        const existing = overrides.find((o) => o.id === l.id);
        if (existing) {
          existing.patch = { ...existing.patch, ...patch };
          update("overrides", l.id, { patch: existing.patch });
        } else insert("overrides", { id: l.id, patch });
        updated++;
      }
      return { ok: true, message: `${updated} listing${updated === 1 ? "" : "s"} updated.${missing.length ? ` Not found: ${missing.join("; ")}.` : ""}` };
    }
    const existing = new Set(allListings().map((l) => `${slugify(l.name)}|${l.locations[0]?.islandId}`));
    const pending = new Set(read<Submission>("submissions").filter((x) => x.status === "pending").map((x) => `${slugify(x.payload.name ?? "")}|${x.payload.islandId}`));
    let added = 0;
    const skipped: string[] = [];
    for (const raw of items as Record<string, unknown>[]) {
      const name = String(raw.name ?? "").trim();
      const categoryId = String(raw.categoryId ?? "");
      const loc = (raw.locations as Listing["locations"] | undefined)?.[0];
      const islandId = loc?.islandId ?? "";
      if (!name || !categoryId || !islandId || !raw.description || !loc) {
        skipped.push(name || "(no name): missing name, category, description or location");
        continue;
      }
      const key = `${slugify(name)}|${islandId}`;
      if (existing.has(key) || pending.has(key)) {
        skipped.push(`${name}: already listed or waiting for review`);
        continue;
      }
      pending.add(key);
      insert<Omit<Submission, "id"> & { id?: string }>("submissions", {
        type: "new",
        payload: { ...(raw as Partial<Listing>), islandId, settlement: loc.settlement, contactName: "Bahamas Search research", contactEmail: "research@bahamas-search.invalid" },
        status: "pending",
        createdAt: new Date().toISOString(),
        note: `Research import. Source: ${String(raw.source ?? "not given")}`,
      });
      added++;
    }
    return { ok: true, message: `${added} listing${added === 1 ? "" : "s"} added to the queue.${skipped.length ? ` Skipped: ${skipped.join("; ")}.` : ""}` };
  } finally {
    await flushStore();
  }
}
