"use client";

// Records call / website / directions clicks for the owner analytics dashboard.
export default function TrackLink({ listingId, kind, href, external, className, children }: { listingId: string; kind: "call" | "website" | "directions"; href: string; external?: boolean; className?: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      className={className}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      onClick={() => {
        try {
          navigator.sendBeacon?.("/api/track", JSON.stringify({ listingId, kind }));
        } catch {
          /* analytics is best-effort */
        }
      }}
    >
      {children}
    </a>
  );
}
