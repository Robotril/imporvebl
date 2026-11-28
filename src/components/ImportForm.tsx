"use client";

import { useActionState } from "react";
import { importListings, type ImportState } from "@/app/actions";

export default function ImportForm() {
  const [s, action, pending] = useActionState(importListings, {} as ImportState);
  return (
    <form action={action} className="space-y-4">
      <label htmlFor="import-json" className="lbl">
        Listings (JSON array)
      </label>
      <textarea id="import-json" name="json" rows={14} className="field font-[inherit] text-[14px]" placeholder='[{"name": "…", "categoryId": "restaurants", "description": "…", "locations": [{"id": "1", "islandId": "nassau-paradise-island", "settlement": "Downtown Nassau", "lat": 25.07, "lng": -77.34}], "phone": "…", "website": "…", "source": "Business website, checked 2026-11-28"}]' />
      {s.message && (
        <p role={s.ok ? "status" : "alert"} className={`px-4 py-3 text-[15px] ${s.ok ? "bg-glow" : "bg-gold-2"}`}>
          {s.message}
        </p>
      )}
      <button className="btn btn-dark" disabled={pending}>
        {pending ? "Importing…" : "Add to approval queue"}
      </button>
    </form>
  );
}
