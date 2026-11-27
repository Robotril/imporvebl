"use client";

import { useEffect } from "react";

// Counts one profile view per page load for the owner's analytics.
export default function ViewBeacon({ listingId }: { listingId: string }) {
  useEffect(() => {
    try {
      navigator.sendBeacon?.("/api/track", JSON.stringify({ listingId, kind: "view" }));
    } catch {
      /* best effort */
    }
  }, [listingId]);
  return null;
}
