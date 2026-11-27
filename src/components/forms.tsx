"use client";

import { useActionState, useState } from "react";
import { claimListing, submitEdit, submitListing, submitReport, submitReview, signIn, type FormState } from "@/app/actions";
import { categories } from "@/lib/data/categories";
import { islands } from "@/lib/data/islands";

function Msg({ s }: { s: FormState }) {
  if (!s.message) return null;
  return (
    <p role={s.ok ? "status" : "alert"} className={`px-4 py-3 text-[16px] ${s.ok ? "bg-bank-2" : "bg-gold-2"}`}>
      {s.message}
    </p>
  );
}

function Field({ name, label, s, hint, children }: { name: string; label: string; s: FormState; hint?: string; children: (props: { id: string; name: string; "aria-invalid"?: boolean; "aria-describedby"?: string; defaultValue?: string }) => React.ReactNode }) {
  const id = `f-${name}`;
  const err = s.errors?.[name];
  const describedBy = [hint ? `${id}-hint` : "", err ? `${id}-err` : ""].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label className="lbl" htmlFor={id}>
        {label}
      </label>
      {children({ id, name, "aria-invalid": err ? true : undefined, "aria-describedby": describedBy, defaultValue: s.values?.[name] })}
      {hint && (
        <p id={`${id}-hint`} className="hint">
          {hint}
        </p>
      )}
      {err && (
        <p id={`${id}-err`} className="err">
          {err}
        </p>
      )}
    </div>
  );
}

const init: FormState = {};

// ── Review ───────────────────────────────────────────────────────────────
export function ReviewForm({ listingId, signedIn, path }: { listingId: string; signedIn: boolean; path: string }) {
  const [s, action, pending] = useActionState(submitReview, init);
  const [rating, setRating] = useState(Number(s.values?.rating ?? 0));
  if (s.ok) return <Msg s={s} />;
  if (!signedIn)
    return (
      <p className="text-[16px]">
        <a className="link" href={`/signin?next=${encodeURIComponent(path)}`}>
          Sign in
        </a>{" "}
        to write a review. Signed-in reviews help us keep ratings honest.
      </p>
    );
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="listingId" value={listingId} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <fieldset>
        <legend className="lbl">Your rating</legend>
        <div className="flex gap-1" role="radiogroup" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer">
              <input type="radio" name="rating" value={n} className="peer sr-only" defaultChecked={Number(s.values?.rating) === n} onChange={() => setRating(n)} ref={(el) => { if (el?.checked && rating !== n) setRating(n); }} />
              <span className={`flex h-11 w-11 items-center justify-center transition-colors peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-bank ${n <= rating ? "bg-gold" : "bg-sand-2"}`}>
                <svg viewBox="0 0 16 16" width="20" height="20" aria-hidden>
                  <path d="M8 .8l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L.8 6.1l5-.7z" fill={n <= rating ? "#1d2329" : "#545c64"} />
                </svg>
              </span>
              <span className="sr-only">{n} star{n > 1 ? "s" : ""}</span>
            </label>
          ))}
        </div>
        {s.errors?.rating && <p className="err">{s.errors.rating}</p>}
      </fieldset>
      <Field name="author" label="Name shown with your review" s={s}>
        {(p) => <input {...p} className="field" maxLength={60} required />}
      </Field>
      <Field name="title" label="Title (optional)" s={s}>
        {(p) => <input {...p} className="field" maxLength={100} />}
      </Field>
      <Field name="body" label="Your review" s={s} hint="What did you order, book or have done? At least 30 characters.">
        {(p) => <textarea {...p} rows={5} className="field" maxLength={2000} required />}
      </Field>
      <Field name="visitedOn" label="When did you visit or use them?" s={s}>
        {(p) => <input {...p} type="month" className="field max-w-xs" />}
      </Field>
      <label className="flex items-start gap-3 text-[16px]">
        <input type="checkbox" name="receipt" className="mt-1 h-5 w-5 accent-ocean" /> I can show a receipt or booking if asked. Reviews we can confirm are marked as a verified visit.
      </label>
      <Msg s={s} />
      <button className="btn btn-dark" disabled={pending}>
        {pending ? "Sending…" : "Submit review"}
      </button>
      <p className="hint">Businesses cannot pay to remove reviews or to have reviews written. Read our review policy.</p>
    </form>
  );
}

// ── Report a problem ──────────────────────────────────────────────────────
export function ReportForm({ listingId }: { listingId: string }) {
  const [s, action, pending] = useActionState(submitReport, init);
  if (s.ok) return <Msg s={s} />;
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="listingId" value={listingId} />
      <Field name="reason" label="What's wrong?" s={s}>
        {(p) => (
          <select {...p} className="field" required defaultValue="">
            <option value="" disabled>
              Choose one
            </option>
            <option value="closed">It has closed permanently</option>
            <option value="contact">Phone, email or website is wrong</option>
            <option value="hours">Opening hours are wrong</option>
            <option value="location">The location is wrong</option>
            <option value="duplicate">It's listed twice</option>
            <option value="other">Something else</option>
          </select>
        )}
      </Field>
      <Field name="details" label="Details (optional)" s={s}>
        {(p) => <textarea {...p} rows={3} className="field" maxLength={1000} />}
      </Field>
      <Msg s={s} />
      <button className="btn btn-quiet" disabled={pending}>
        {pending ? "Sending…" : "Send report"}
      </button>
    </form>
  );
}

// ── Claim ─────────────────────────────────────────────────────────────────
export function ClaimForm({ listingId }: { listingId: string }) {
  const [s, action, pending] = useActionState(claimListing, init);
  if (s.ok) return <Msg s={s} />;
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="listingId" value={listingId} />
      <Field name="contactName" label="Your name" s={s}>
        {(p) => <input {...p} className="field" autoComplete="name" required />}
      </Field>
      <Field name="contactEmail" label="Email" s={s}>
        {(p) => <input {...p} type="email" className="field" autoComplete="email" required />}
      </Field>
      <Field name="role" label="Your role" s={s}>
        {(p) => <input {...p} className="field" placeholder="Owner, manager…" required />}
      </Field>
      <Field name="evidence" label="How can we confirm it? (optional)" s={s} hint="For example: business licence number, or we can call the listed phone number.">
        {(p) => <input {...p} className="field" />}
      </Field>
      <Msg s={s} />
      <button className="btn btn-dark" disabled={pending}>
        {pending ? "Sending…" : "Request ownership"}
      </button>
    </form>
  );
}

// ── New listing ───────────────────────────────────────────────────────────
export function ListingForm() {
  const [s, action, pending] = useActionState(submitListing, init);
  if (s.ok)
    return (
      <div className="space-y-4">
        <Msg s={s} />
        <a href="/list-your-business" className="btn btn-quiet">
          Add another business
        </a>
      </div>
    );
  return (
    <form action={action} className="grid gap-5 md:grid-cols-2" noValidate>
      <div className="md:col-span-2">
        <Field name="name" label="Business name" s={s}>
          {(p) => <input {...p} className="field" required maxLength={120} />}
        </Field>
      </div>
      <Field name="categoryId" label="Category" s={s}>
        {(p) => (
          <select {...p} className="field" required defaultValue={s.values?.categoryId ?? ""}>
            <option value="" disabled>
              Choose a category
            </option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        )}
      </Field>
      <Field name="islandId" label="Island" s={s}>
        {(p) => (
          <select {...p} className="field" required defaultValue={s.values?.islandId ?? ""}>
            <option value="" disabled>
              Choose an island
            </option>
            {islands.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name}
              </option>
            ))}
          </select>
        )}
      </Field>
      <Field name="settlement" label="Settlement or area" s={s}>
        {(p) => <input {...p} className="field" placeholder="Rock Sound, Carmichael, Alice Town…" required />}
      </Field>
      <Field name="address" label="Street address (optional)" s={s} hint="Leave blank if you work from home or travel to customers.">
        {(p) => <input {...p} className="field" />}
      </Field>
      <div className="md:col-span-2">
        <Field name="description" label="What does the business do?" s={s} hint="20 to 600 characters. Plain words work best: what you sell or fix, and who for.">
          {(p) => <textarea {...p} rows={4} className="field" maxLength={600} required />}
        </Field>
      </div>
      <div className="md:col-span-2">
        <Field name="services" label="Main services (optional)" s={s} hint="Separate with commas, for example: leak repair, water heaters, septic.">
          {(p) => <input {...p} className="field" />}
        </Field>
      </div>
      <Field name="phone" label="Phone (optional)" s={s}>
        {(p) => <input {...p} type="tel" className="field" autoComplete="tel" />}
      </Field>
      <Field name="website" label="Website or social page (optional)" s={s} hint="No website? That's fine.">
        {(p) => <input {...p} className="field" inputMode="url" />}
      </Field>
      <Field name="email" label="Business email (optional)" s={s}>
        {(p) => <input {...p} type="email" className="field" />}
      </Field>
      <label className="flex items-center gap-3 self-end pb-3 text-[16px]">
        <input type="checkbox" name="mobile" className="h-5 w-5 accent-ocean" /> We travel to customers (no storefront)
      </label>
      <div className="md:col-span-2 mt-4">
        <h3 className="text-[22px] tracking-[-0.02em]">About you</h3>
        <p className="hint">Not shown publicly. We use it to confirm the listing.</p>
      </div>
      <Field name="contactName" label="Your name" s={s}>
        {(p) => <input {...p} className="field" autoComplete="name" required />}
      </Field>
      <Field name="contactEmail" label="Your email" s={s}>
        {(p) => <input {...p} type="email" className="field" autoComplete="email" required />}
      </Field>
      <Field name="relationship" label="You are" s={s}>
        {(p) => (
          <select {...p} className="field" defaultValue={s.values?.relationship ?? "owner"}>
            <option value="owner">The owner</option>
            <option value="employee">Staff or manager</option>
            <option value="customer">A customer suggesting it</option>
          </select>
        )}
      </Field>
      <div className="md:col-span-2">
        <label className="flex items-start gap-3 text-[16px]">
          <input type="checkbox" name="agree" className="mt-1 h-5 w-5 accent-ocean" aria-describedby={s.errors?.agree ? "agree-err" : undefined} /> The information is accurate to the best of my knowledge, and I may be contacted to confirm it.
        </label>
        {s.errors?.agree && (
          <p id="agree-err" className="err">
            {s.errors.agree}
          </p>
        )}
      </div>
      <div className="md:col-span-2 space-y-4">
        <Msg s={s} />
        <button className="btn btn-dark" disabled={pending}>
          {pending ? "Sending…" : "Submit free listing"}
        </button>
      </div>
    </form>
  );
}

// ── Sign in (demo) ────────────────────────────────────────────────────────
export function SignInForm({ next, need }: { next?: string; need?: string }) {
  const [s, action, pending] = useActionState(signIn, init);
  const [role, setRole] = useState(need === "admin" ? "admin" : need === "owner" ? "owner" : "member");
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="next" value={next ?? ""} />
      <Field name="email" label="Email" s={s}>
        {(p) => <input {...p} type="email" className="field" autoComplete="email" required />}
      </Field>
      <fieldset>
        <legend className="lbl">Sign in as</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {[
            ["member", "Member", "Write reviews"],
            ["owner", "Business owner", "Manage a listing"],
            ["admin", "Administrator", "Moderate and analyse"],
          ].map(([v, label, d]) => (
            <label key={v} className={`cursor-pointer p-3 transition-colors ${role === v ? "bg-ocean text-sand" : "bg-sand-2 hover:bg-sand-3"}`}>
              <input type="radio" name="role" value={v} checked={role === v} onChange={() => setRole(v)} className="sr-only" />
              <span className="block font-medium">{label}</span>
              <span className="block text-small opacity-80">{d}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {role === "admin" && (
        <Field name="passcode" label="Admin passcode" s={s} hint="Set ADMIN_PASSCODE on the server. In local development it can be left blank.">
          {(p) => <input {...p} type="password" className="field" autoComplete="current-password" />}
        </Field>
      )}
      <Msg s={s} />
      <button className="btn btn-dark w-full" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

// ── Owner edit ────────────────────────────────────────────────────────────
export function EditListingForm({ listing }: { listing: { id: string; description: string; phone?: string; website?: string; services?: string[]; offer?: string; hoursText?: string; canOffer: boolean } }) {
  const [s, action, pending] = useActionState(submitEdit, init);
  const v = (k: string, d?: string) => s.values?.[k] ?? d ?? "";
  return (
    <form action={action} className="grid gap-5 md:grid-cols-2">
      <input type="hidden" name="listingId" value={listing.id} />
      <div className="md:col-span-2">
        <label className="lbl" htmlFor="e-desc">Description</label>
        <textarea id="e-desc" name="description" rows={4} className="field" defaultValue={v("description", listing.description)} aria-invalid={!!s.errors?.description} />
        {s.errors?.description && <p className="err">{s.errors.description}</p>}
      </div>
      <div>
        <label className="lbl" htmlFor="e-phone">Phone</label>
        <input id="e-phone" name="phone" className="field" defaultValue={v("phone", listing.phone)} />
        {s.errors?.phone && <p className="err">{s.errors.phone}</p>}
      </div>
      <div>
        <label className="lbl" htmlFor="e-web">Website</label>
        <input id="e-web" name="website" className="field" defaultValue={v("website", listing.website)} />
        {s.errors?.website && <p className="err">{s.errors.website}</p>}
      </div>
      <div className="md:col-span-2">
        <label className="lbl" htmlFor="e-svc">Services</label>
        <input id="e-svc" name="services" className="field" defaultValue={v("services", listing.services?.join(", "))} />
        <p className="hint">Separate with commas.</p>
      </div>
      <div className="md:col-span-2">
        <label className="lbl" htmlFor="e-hours">Opening hours</label>
        <textarea id="e-hours" name="hours" rows={3} className="field" defaultValue={v("hours", listing.hoursText)} aria-describedby="e-hours-hint" />
        <p id="e-hours-hint" className="hint">
          One line per day range, 24-hour times: Mon-Fri 08:00-17:00; Sat 09:00-13:00. Hours you confirm here power the “Open now” filter.
        </p>
        {s.errors?.hours && <p className="err">{s.errors.hours}</p>}
      </div>
      <div className="md:col-span-2">
        <label className="lbl" htmlFor="e-offer">Promotional offer</label>
        <input id="e-offer" name="offer" className="field" defaultValue={v("offer", listing.offer)} disabled={!listing.canOffer} maxLength={140} />
        <p className="hint">{listing.canOffer ? "Shown on your Featured or Premium placement. 140 characters." : "Offers are part of the Featured and Premium plans."}</p>
      </div>
      <div className="md:col-span-2 space-y-3">
        <Msg s={s} />
        <button className="btn btn-dark" disabled={pending}>
          {pending ? "Sending…" : "Send changes for review"}
        </button>
      </div>
    </form>
  );
}
