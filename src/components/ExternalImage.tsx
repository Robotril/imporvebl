"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** A business's own link-preview image; if it ever fails to load, show the fallback (the illustration). */
export default function ExternalImage({ src, logo, eager, fallback }: { src: string; logo: boolean; eager: boolean; fallback: ReactNode }) {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  // The image can fail before React hydrates and attaches onError; catch that case too.
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, []);
  if (failed) return <>{fallback}</>;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img ref={ref} src={src} alt="" loading={eager ? "eager" : "lazy"} referrerPolicy="no-referrer" onError={() => setFailed(true)} className={`h-full w-full ${logo ? "object-contain p-3" : "object-cover"}`} />
  );
}
