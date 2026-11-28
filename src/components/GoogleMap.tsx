"use client";

import { useEffect, useRef, useState } from "react";
import { embedUrl, type EmbedMode } from "@/lib/maps";

// A Google map that never slows the page down:
//  - nothing from Google loads until the map is about to scroll into view,
//    and then only when the browser is idle;
//  - until it has loaded, the lightweight schematic map (children) is shown;
//  - the swap is an opacity crossfade (compositor-only, no layout work);
//  - with no key configured, the schematic map simply stays.
// Google's logo, attribution and terms stay visible: nothing is laid over the map.

export default function GoogleMap({
  embed,
  title,
  children,
  className = "",
  aspect = "aspect-[4/3]",
  allowSatellite = true,
}: {
  embed: EmbedMode;
  title: string;
  children: React.ReactNode;
  className?: string;
  aspect?: string;
  allowSatellite?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [maptype, setMaptype] = useState<"roadmap" | "satellite">(embed.maptype ?? "roadmap");
  const src = embedUrl({ ...embed, maptype } as EmbedMode);

  useEffect(() => {
    if (!src || near || !ref.current) return;
    const el = ref.current;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          const go = () => setNear(true);
          const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
          if (ric) ric(go, { timeout: 1200 });
          else setTimeout(go, 200);
        }
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [src, near]);

  // Switching map type reloads the iframe; fade the old one out first.
  const switchType = (t: "roadmap" | "satellite") => {
    if (t === maptype) return;
    setLoaded(false);
    setMaptype(t);
  };

  return (
    <div className={className}>
      <div ref={ref} className={`relative overflow-hidden bg-paper ${aspect}`}>
        <div className={`absolute inset-0 transition-opacity duration-500 ${loaded ? "opacity-0" : "opacity-100"}`} aria-hidden={loaded}>
          {children}
        </div>
        {src && near && (
          <iframe
            key={maptype}
            title={title}
            src={src}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
            onLoad={() => setLoaded(true)}
            className={`absolute inset-0 h-full w-full border-0 transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"}`}
          />
        )}
        {src && !loaded && near && (
          <span className="pointer-events-none absolute bottom-3 left-3 bg-paper/90 px-2.5 py-1 text-small text-muted" aria-live="polite">
            Loading Google Maps…
          </span>
        )}
      </div>
      {src && allowSatellite && (
        <div className="mt-2 flex items-center gap-1" role="radiogroup" aria-label="Map type">
          {(["satellite", "roadmap"] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="radio"
              aria-checked={maptype === t}
              onClick={() => switchType(t)}
              className={`min-h-[36px] px-3 text-[14px] font-medium transition-colors duration-150 ${maptype === t ? "bg-ocean text-sand" : "bg-sand-2 text-ink hover:bg-sand-3"}`}
            >
              {t === "satellite" ? "Satellite" : "Map"}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
