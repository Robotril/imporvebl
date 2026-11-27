"use client";

import { useEffect, useState } from "react";
import BahamasMap, { type MapPin } from "./BahamasMap";

// Keeps the map and the result list in step: hovering a result lights its pin,
// hovering a pin lights its result.
export default function MapPanel({ pins, focusIsland }: { pins: MapPin[]; focusIsland?: string }) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const cards = Array.from(document.querySelectorAll<HTMLElement>("article[data-id]"));
    const on = (e: Event) => setActive((e.currentTarget as HTMLElement).dataset.id ?? null);
    const off = () => setActive(null);
    cards.forEach((c) => {
      c.addEventListener("mouseenter", on);
      c.addEventListener("focusin", on);
      c.addEventListener("mouseleave", off);
    });
    return () =>
      cards.forEach((c) => {
        c.removeEventListener("mouseenter", on);
        c.removeEventListener("focusin", on);
        c.removeEventListener("mouseleave", off);
      });
  }, [pins]);
  useEffect(() => {
    document.querySelectorAll<HTMLElement>("article[data-id]").forEach((c) => c.classList.toggle("bg-sand-2", c.dataset.id === active));
  }, [active]);
  return (
    <div>
      <BahamasMap pins={pins} focusIsland={focusIsland} activeId={active} onHover={setActive} label={`Map of ${pins.length} results`} />
      <p className="mt-2 text-small text-muted">Schematic map. Use Directions on a result for turn-by-turn navigation.</p>
    </div>
  );
}
