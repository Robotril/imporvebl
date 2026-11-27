"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";

// Progressive enhancement: the filters are a plain GET form that works without
// JavaScript; with JavaScript they apply as soon as they change.
export default function FilterForm({ children, className }: { children: React.ReactNode; className?: string }) {
  const router = useRouter();
  const ref = useRef<HTMLFormElement>(null);
  const params = useSearchParams();
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState("");

  const apply = () => {
    const fd = new FormData(ref.current!);
    const p = new URLSearchParams();
    for (const [k, v] of fd.entries()) if (typeof v === "string" && v !== "") p.append(k, v);
    router.push(`/search?${p}`, { scroll: false });
  };

  return (
    <form ref={ref} action="/search" method="get" className={className} onChange={apply} onSubmit={(e) => (e.preventDefault(), apply())}>
      {children}
      <div className="mt-6">
        <button
          type="button"
          className="btn btn-quiet w-full"
          onClick={() => {
            if (!navigator.geolocation) return setGeoError("Your browser can't share location.");
            setLocating(true);
            navigator.geolocation.getCurrentPosition(
              (pos) => {
                const p = new URLSearchParams(params.toString());
                p.set("lat", pos.coords.latitude.toFixed(4));
                p.set("lng", pos.coords.longitude.toFixed(4));
                p.set("sort", "distance");
                setLocating(false);
                router.push(`/search?${p}`, { scroll: false });
              },
              () => {
                setLocating(false);
                setGeoError("Location was not shared. Choose an island instead.");
              },
              { timeout: 8000 },
            );
          }}
        >
          {locating ? "Finding you…" : params.get("lat") ? "Location on: sorted by distance" : "Use my location"}
        </button>
        {geoError && <p className="err">{geoError}</p>}
      </div>
      <noscript>
        <button type="submit" className="btn btn-dark mt-4 w-full">
          Apply filters
        </button>
      </noscript>
    </form>
  );
}
