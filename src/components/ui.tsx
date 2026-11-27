import Link from "next/link";
import type { Listing } from "@/lib/types";
import { categoryById } from "@/lib/data/categories";

// Small presentational pieces shared across pages.

export function TrustBadge({ l }: { l: Pick<Listing, "verification"> }) {
  switch (l.verification) {
    case "verified":
      return (
        <span className="inline-flex items-center gap-1 text-small font-medium text-bank-ink" title="Details confirmed by the business and checked by our team">
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden fill="currentColor">
            <path d="M8 0 10 2.2 13 2 13.5 5 16 7l-1.6 2.6L15 13l-3 .4L10 16l-2-1.6L6 16l-1.9-2.6L1 13l.6-3.4L0 7l2.5-2L3 2l3 .2z" />
            <path d="m5 8 2 2 4-4" stroke="#fffdf9" strokeWidth="1.6" fill="none" />
          </svg>
          Verified
        </span>
      );
    case "public":
      return <span className="text-small font-medium text-muted" title="Public place or service described from public information. Check details before you go.">Public information</span>;
    case "community":
      return <span className="text-small font-medium text-muted" title="Submitted by the community and moderated, not yet verified">Community listing</span>;
    case "sample":
      return (
        <span className="inline-flex items-center bg-[#ece4f6] px-1.5 py-0.5 text-small font-medium text-sample" title="Demonstration data. This is not a real business.">
          Sample listing
        </span>
      );
  }
}

export function SponsoredLabel({ tier }: { tier: Listing["tier"] }) {
  if (tier === "free") return null;
  return (
    <span className="inline-flex items-center bg-gold px-1.5 py-0.5 text-small font-semibold text-ink" title="This business pays for this placement. It does not affect organic ranking.">
      Sponsored
    </span>
  );
}

const STAR = "M8 .8l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L.8 6.1l5-.7z";

/** Five small stars, filled to the rounded rating. Decorative: the number carries the meaning. */
export function StarRow({ value, size = 14 }: { value: number; size?: number }) {
  const n = Math.round(value);
  return (
    <span aria-hidden className="inline-flex gap-[2px] self-center">
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} viewBox="0 0 16 16" width={size} height={size}>
          <path d={STAR} fill={i < n ? "#e0a82e" : "#e1d8c7"} />
        </svg>
      ))}
    </span>
  );
}

export function Stars({ rating, count, sample }: { rating?: number; count?: number; sample?: boolean }) {
  if (!rating || !count) return null;
  return (
    <span className="inline-flex items-baseline gap-1.5 tabular" aria-label={`Rated ${rating} out of 5 from ${count} reviews${sample ? " (sample data)" : ""}`}>
      <span className="font-semibold">{rating.toFixed(1)}</span>
      <StarRow value={rating} />
      <span className="text-small text-muted">({count})</span>
    </span>
  );
}

const GROUP_TONE: Record<string, [string, string]> = {
  food: ["#c4472f", "#fffdf9"],
  stay: ["#123d61", "#f6f2ea"],
  outdoors: ["#44c2bd", "#0a2c4a"],
  activities: ["#0b6d69", "#f6f2ea"],
  transport: ["#1d2329", "#f6f2ea"],
  shopping: ["#f1c04f", "#1d2329"],
  health: ["#8fdcd6", "#0a2c4a"],
  home: ["#1c5078", "#f6f2ea"],
  auto: ["#545c64", "#f6f2ea"],
  professional: ["#e1d8c7", "#1d2329"],
  government: ["#0a2c4a", "#f6f2ea"],
  education: ["#fbe9b8", "#1d2329"],
  community: ["#ece5d8", "#1d2329"],
};

/** A flat initial tile for listings without a photo or logo (no placeholder imagery). */
export function InitialTile({ l, className = "" }: { l: Pick<Listing, "name" | "categoryId">; className?: string }) {
  const g = categoryById.get(l.categoryId)?.group ?? "community";
  const [bg, fg] = GROUP_TONE[g];
  const initials = l.name
    .replace(/\(.*?\)/g, "")
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
  return (
    <div className={`flex items-center justify-center ${className}`} style={{ background: bg, color: fg }} aria-hidden>
      {/* Drawn as a mark, not text: it is a monogram standing in for a logo. */}
      <svg viewBox="0 0 100 100" className="h-[62%] w-[62%]">
        <text x="50" y="50" dominantBaseline="central" textAnchor="middle" fontSize="46" fontWeight="600" letterSpacing="-2" fill="currentColor">
          {initials}
        </text>
      </svg>
    </div>
  );
}

export function Notice({ children, tone = "info" }: { children: React.ReactNode; tone?: "info" | "warn" | "success" }) {
  const bg = tone === "warn" ? "bg-gold-2" : tone === "success" ? "bg-bank-2" : "bg-sand-2";
  return <div className={`${bg} px-4 py-3 text-[16px]`}>{children}</div>;
}

export function SectionHead({ title, action, sub }: { title: string; sub?: string; action?: { href: string; label: string } }) {
  return (
    <div className="mb-8 flex flex-col gap-3 md:mb-10 md:flex-row md:items-end md:justify-between">
      <div>
        <h2 className="text-head">{title}</h2>
        {sub && <p className="mt-3 max-w-2xl text-lead text-muted">{sub}</p>}
      </div>
      {action && (
        <Link href={action.href} className="link text-[17px] font-medium">
          {action.label}
        </Link>
      )}
    </div>
  );
}
