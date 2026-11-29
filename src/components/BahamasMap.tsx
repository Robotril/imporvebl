"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { islands } from "@/lib/data/islands";

// A schematic, dependency-free map of the archipelago. Island outlines are
// simplified; pins use real coordinates. A tile map (MapLibre, Mapbox, Google)
// can replace this component behind the same props once a provider key is set.

export interface MapPin {
  id: string;
  lat: number;
  lng: number;
  label: string;
  href?: string;
  sponsored?: boolean;
}

interface Props {
  pins?: MapPin[];
  focusIsland?: string;
  activeId?: string | null;
  onHover?: (id: string | null) => void;
  linkIslands?: boolean;
  className?: string;
  label?: string;
  tone?: "light" | "dark";
}

const ALL = { minLng: -79.45, maxLng: -72.55, minLat: 20.75, maxLat: 27.35 };

export default function BahamasMap({ pins = [], focusIsland, activeId, onHover, linkIslands, className, label = "Map of The Bahamas", tone = "light" }: Props) {
  const [hoverIsland, setHoverIsland] = useState<string | null>(null);

  const bounds = useMemo(() => {
    const pts: { lat: number; lng: number }[] = [];
    if (focusIsland) {
      const isl = islands.find((i) => i.id === focusIsland);
      if (isl) for (const ring of isl.shape) for (const [lng, lat] of ring) pts.push({ lat, lng });
    }
    for (const p of pins) pts.push(p);
    if (!pts.length) return ALL;
    let minLat = Math.min(...pts.map((p) => p.lat));
    let maxLat = Math.max(...pts.map((p) => p.lat));
    let minLng = Math.min(...pts.map((p) => p.lng));
    let maxLng = Math.max(...pts.map((p) => p.lng));
    const pad = Math.max(0.08, (maxLat - minLat) * 0.18, (maxLng - minLng) * 0.18);
    minLat -= pad;
    maxLat += pad;
    minLng -= pad;
    maxLng += pad;
    // keep a pleasant aspect (4:3 to 3:4)
    const w = (maxLng - minLng) * Math.cos(((minLat + maxLat) / 2) * (Math.PI / 180));
    const h = maxLat - minLat;
    if (w / h > 1.5) {
      const d = (w / 1.5 - h) / 2;
      minLat -= d;
      maxLat += d;
    } else if (h / w > 1.4) {
      const d = ((h / 1.4 - w) / 2) / Math.cos(((minLat + maxLat) / 2) * (Math.PI / 180));
      minLng -= d;
      maxLng += d;
    }
    return { minLat, maxLat, minLng, maxLng };
  }, [pins, focusIsland]);

  const k = Math.cos((((bounds.minLat + bounds.maxLat) / 2) * Math.PI) / 180);
  const W = 1000;
  const H = Math.round((W * (bounds.maxLat - bounds.minLat)) / ((bounds.maxLng - bounds.minLng) * k));
  const x = (lng: number) => ((lng - bounds.minLng) / (bounds.maxLng - bounds.minLng)) * W;
  const y = (lat: number) => ((bounds.maxLat - lat) / (bounds.maxLat - bounds.minLat)) * H;
  const scale = W / ((bounds.maxLng - bounds.minLng) * 60); // px per nautical-mile-ish, for stroke sizing

  // Night chart: land as lit shallows on a deep sea. "dark" is the deeper variant for cards.
  const land = tone === "dark" ? "#1f6f78" : "#1b5466";
  const landFocus = "#1f7a80";
  const sea = tone === "dark" ? "#0a0a0a" : "#161616";
  const pinColor = "#ffcb5c";
  const pinR = 16; // viewBox units; the map renders ~300–700px wide

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-label={label} style={{ background: sea, display: "block", width: "100%", height: "auto" }}>
      {islands.map((isl) => {
        const focus = isl.id === focusIsland || isl.id === hoverIsland;
        const shape = isl.shape.map((ring, i) => (
          <polygon key={i} points={ring.map(([lng, lat]) => `${x(lng).toFixed(1)},${y(lat).toFixed(1)}`).join(" ")} fill={focus ? landFocus : land} stroke={focus ? "#00b4c8" : land} strokeWidth={Math.max(2, 3 * scale)} strokeLinejoin="round" style={{ transition: "fill 200ms" }} />
        ));
        const cx = x(isl.lng);
        const cy = y(isl.lat);
        const inView = cx > -50 && cx < W + 50 && cy > -50 && cy < H + 50;
        const showLabel = linkIslands && inView;
        const g = (
          <g onMouseEnter={() => setHoverIsland(isl.id)} onMouseLeave={() => setHoverIsland(null)} onFocus={() => setHoverIsland(isl.id)} onBlur={() => setHoverIsland(null)}>
            {shape}
            {showLabel && (
              <text x={cx + 14} y={cy + 5} fontSize={18} fontWeight={500} fill="#eef3f1" style={{ pointerEvents: "none" }}>
                {isl.short}
              </text>
            )}
          </g>
        );
        return linkIslands ? (
          <Link key={isl.id} href={`/islands/${isl.id}`} aria-label={`${isl.name}: explore`}>
            {g}
          </Link>
        ) : (
          <g key={isl.id}>{g}</g>
        );
      })}
      {pins.map((p, pi) => {
        const active = p.id === activeId;
        const node = (
          <g
            key={p.id}
            transform={`translate(${x(p.lng).toFixed(1)},${y(p.lat).toFixed(1)})`}
            onMouseEnter={() => onHover?.(p.id)}
            onMouseLeave={() => onHover?.(null)}
            style={{ cursor: p.href ? "pointer" : "default" }}
          >
            <title>{p.label}</title>
            <g className="pin-drop" style={{ ["--i" as string]: pi }}>
            <path d={`M0 0 L0 ${-pinR * 2.2} A ${pinR * 1.2} ${pinR * 1.2} 0 0 1 ${pinR * 1.2} ${-pinR}`} fill={p.sponsored ? "#f1c04f" : active ? "#c4472f" : pinColor} transform={active ? "scale(1.35)" : undefined} style={{ transition: "transform 160ms" }} />
            <circle r={pinR * 0.32} fill={p.sponsored ? "#f1c04f" : active ? "#c4472f" : pinColor} />
            </g>
          </g>
        );
        return p.href ? (
          <Link key={p.id} href={p.href} aria-label={p.label}>
            {node}
          </Link>
        ) : (
          node
        );
      })}
    </svg>
  );
}
