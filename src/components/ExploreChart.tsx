"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { islands } from "@/lib/data/islands";
import { creatures, seaLabels, type Creature, type Glyph } from "@/lib/data/wildlife";

// The Explore chart: the whole archipelago as an interactive night chart.
// Static SVG (banks, grid, seas, currents, wildlife), with a handful of cheap
// CSS transform/opacity animations: one sonar sweep, bobbing animals, pulsing
// soundings. Hover or tap an island or an animal to see it in the side panel.

const B = { minLng: -80.2, maxLng: -72.2, minLat: 20.5, maxLat: 27.7 };
const W = 1200;
const k = Math.cos((((B.minLat + B.maxLat) / 2) * Math.PI) / 180);
const H = Math.round((W * (B.maxLat - B.minLat)) / ((B.maxLng - B.minLng) * k));
const x = (lng: number) => ((lng - B.minLng) / (B.maxLng - B.minLng)) * W;
const y = (lat: number) => ((B.maxLat - lat) / (B.maxLat - B.minLat)) * H;
const pts = (ring: [number, number][]) => ring.map(([lng, lat]) => `${x(lng).toFixed(1)},${y(lat).toFixed(1)}`).join(" ");

// Small flat glyphs, drawn in a 40×40 box centred on 0,0.
function GlyphArt({ g }: { g: Glyph }) {
  switch (g) {
    case "pig":
      return (
        <g>
          <ellipse cx="0" cy="2" rx="13" ry="9" fill="#f7a9bd" />
          <circle cx="11" cy="-3" r="7" fill="#f7a9bd" />
          <path d="M9 -10 l3 -5 l2 6z" fill="#f08aa5" />
          <ellipse cx="17" cy="-2" rx="3" ry="2.4" fill="#f08aa5" />
          <circle cx="12" cy="-5" r="1.1" fill="#02101a" />
          <path d="M-7 10v5M-1 10v5M5 10v5M10 9v5" stroke="#f08aa5" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M-13 0 q-5 -2 -4 -6" stroke="#f08aa5" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </g>
      );
    case "flamingo":
      return (
        <g fill="none" strokeLinecap="round">
          <ellipse cx="-2" cy="0" rx="10" ry="6" fill="#ff7fa8" />
          <path d="M6 -2 C14 -6 4 -14 8 -18 C10 -21 14 -20 14 -17" stroke="#ff7fa8" strokeWidth="3" />
          <path d="M14 -17 l5 2" stroke="#02101a" strokeWidth="2.4" />
          <path d="M-2 5 V18 M1 5 L4 12 L-1 18" stroke="#ff9cbd" strokeWidth="1.8" />
        </g>
      );
    case "parrot":
      return (
        <g>
          <path d="M-6 -8 C4 -14 12 -4 8 6 C6 12 -2 16 -8 12 C-12 6 -12 -4 -6 -8z" fill="#53d17f" />
          <circle cx="3" cy="-6" r="5" fill="#ff6b6b" />
          <path d="M7 -6 l5 2 l-5 2z" fill="#ffe08a" />
          <circle cx="3" cy="-7" r="1.1" fill="#02101a" />
          <path d="M-8 12 l-4 7 M-5 13 l-1 7" stroke="#3a9fd6" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );
    case "iguana":
      return (
        <g fill="#a9d86b">
          <path d="M-18 6 C-10 2 -6 -2 2 -2 C8 -2 12 -6 18 -4 C14 0 10 2 4 3 C-2 4 -8 8 -18 6z" />
          <path d="M-2 3 l-3 6 M6 2 l2 6" stroke="#a9d86b" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="15" cy="-4" r="1" fill="#02101a" />
          <path d="M-4 -3 l2 -4 l2 3 l2 -4 l2 3 l2 -3" stroke="#7fb64a" strokeWidth="1.4" fill="none" />
        </g>
      );
    case "shark":
      return (
        <g>
          <path d="M-6 6 L2 -14 L10 6z" fill="#9fb7c6" />
          <path d="M-18 8 q6 -5 12 0 t12 0 t12 0" stroke="#46e0cf" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      );
    case "dolphin":
      return (
        <g>
          <path d="M-16 8 C-8 -10 10 -12 17 -2 C11 -5 4 -4 -1 0 L3 6 L-4 2 C-8 6 -11 9 -16 8z" fill="#8fd0ff" />
          <path d="M-18 12 q6 -4 12 0 t12 0" stroke="#46e0cf" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </g>
      );
    case "turtle":
      return (
        <g>
          <ellipse cx="0" cy="0" rx="11" ry="8" fill="#5fcf98" />
          <path d="M-5 -4 h10 M-6 0 h12 M-5 4 h10" stroke="#2f9c6a" strokeWidth="1.2" />
          <circle cx="13" cy="-1" r="3.5" fill="#7fe0b0" />
          <path d="M-8 -7 l-6 -4 M8 -7 l5 -5 M-8 7 l-6 4 M8 7 l5 5" stroke="#7fe0b0" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case "whale":
      return (
        <g>
          <path d="M0 8 C0 0 -2 -4 -12 -8 C-6 -10 -2 -8 0 -4 C2 -8 6 -10 12 -8 C2 -4 0 0 0 8z" fill="#7fa9c9" />
          <path d="M-16 10 q8 -5 16 0 t16 0" stroke="#46e0cf" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </g>
      );
    case "bonefish":
      return (
        <g>
          <path d="M-14 0 C-6 -8 8 -8 14 0 C8 8 -6 8 -14 0z" fill="#d9e8ef" />
          <path d="M-14 0 l-6 -6 v12z" fill="#b8ccd6" />
          <circle cx="9" cy="-1" r="1.2" fill="#02101a" />
        </g>
      );
    case "conch":
      return (
        <g>
          <path d="M-12 8 C-14 -2 -6 -12 6 -12 C14 -10 16 -2 10 4 C6 8 -2 10 -12 8z" fill="#ffb48c" />
          <path d="M6 -12 C2 -6 0 0 -12 8" stroke="#ff8f6b" strokeWidth="1.6" fill="none" />
          <path d="M-12 8 C-6 12 4 12 12 6" fill="#ffd2b8" />
        </g>
      );
  }
}

type Focus = { kind: "island"; id: string } | { kind: "creature"; c: Creature } | null;

export default function ExploreChart({ counts }: { counts: Record<string, number> }) {
  const [focus, setFocus] = useState<Focus>(null);
  const isl = focus?.kind === "island" ? islands.find((i) => i.id === focus.id) : undefined;
  const cr = focus?.kind === "creature" ? focus.c : undefined;
  const gulf = useMemo(() => `M${x(-79.75)},${y(23.2)} C${x(-79.6)},${y(24.6)} ${x(-79.9)},${y(25.8)} ${x(-79.55)},${y(27.4)}`, []);

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="relative overflow-hidden bg-[#020c15] lg:col-span-9" onMouseLeave={() => setFocus(null)}>
        <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[130%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full">
          <div className="sonar-sweep absolute inset-0 rounded-full" />
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="relative block h-auto w-full" role="group" aria-label="Interactive chart of The Bahamas with seas, channels and wildlife">
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10z" fill="#46e0cf" fillOpacity="0.5" />
            </marker>
          </defs>

          {/* grid */}
          <g stroke="#46e0cf" strokeOpacity="0.08">
            {[21, 22, 23, 24, 25, 26, 27].map((l) => (
              <line key={l} x1="0" x2={W} y1={y(l)} y2={y(l)} />
            ))}
            {[-80, -79, -78, -77, -76, -75, -74, -73].map((l) => (
              <line key={l} y1="0" y2={H} x1={x(l)} x2={x(l)} />
            ))}
          </g>
          <g fill="#94adbb" fillOpacity="0.5" fontSize="12" className="tabular">
            {[21, 22, 23, 24, 25, 26, 27].map((l) => (
              <text key={l} x="8" y={y(l) - 5}>
                {l}°N
              </text>
            ))}
            {[-79, -78, -77, -76, -75, -74, -73].map((l) => (
              <text key={l} x={x(l) + 5} y={H - 8}>
                {Math.abs(l)}°W
              </text>
            ))}
          </g>

          {/* the Gulf Stream, flowing north up the Straits of Florida */}
          <path d={gulf} stroke="#46e0cf" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="2 10" strokeLinecap="round" fill="none" markerEnd="url(#arrow)" />
          <text x={x(-79.95)} y={y(26.6)} fill="#a6f3ea" fillOpacity="0.5" fontSize="12" fontStyle="italic" transform={`rotate(-84 ${x(-79.95)} ${y(26.6)})`}>
            Gulf Stream
          </text>

          {/* seas and channels */}
          {seaLabels.map((s) => (
            <g key={s.name} transform={`rotate(${s.rotate ?? 0} ${x(s.lng)} ${y(s.lat)})`}>
              <text x={x(s.lng)} y={y(s.lat)} textAnchor="middle" fill="#a6f3ea" fillOpacity={s.size > 20 ? 0.32 : 0.5} fontSize={s.size} fontStyle="italic" letterSpacing={s.size > 20 ? 8 : 2}>
                {s.name}
              </text>
              {s.note && (
                <text x={x(s.lng)} y={y(s.lat) + s.size + 2} textAnchor="middle" fill="#94adbb" fillOpacity="0.55" fontSize="11">
                  {s.note}
                </text>
              )}
            </g>
          ))}

          {/* banks */}
          <g strokeLinejoin="round" fill="none" stroke="#46e0cf">
            {[40, 22, 9].map((w, n) => (
              <g key={w} strokeWidth={w} strokeOpacity={[0.05, 0.09, 0.17][n]}>
                {islands.flatMap((i) => i.shape.map((r, m) => <polygon key={`${i.id}${m}`} points={pts(r)} />))}
              </g>
            ))}
          </g>

          {/* islands */}
          {islands.map((i) => {
            const on = focus?.kind === "island" && focus.id === i.id;
            return (
              <Link
                key={i.id}
                href={`/islands/${i.id}`}
                aria-label={`${i.name}: ${counts[i.id] ?? 0} listings. ${i.character}`}
                className={`chart-island ${on ? "is-on" : ""}`}
                onMouseEnter={() => setFocus({ kind: "island", id: i.id })}
                onFocus={() => setFocus({ kind: "island", id: i.id })}
              >
                {i.shape.map((r, n) => (
                  <polygon key={n} points={pts(r)} strokeWidth="2" strokeLinejoin="round" />
                ))}
                <text x={x(i.lng) + 18} y={y(i.lat) + 4} fontSize="15" fontWeight="600" fill="#eef3f1" fillOpacity={on ? 1 : 0.8}>
                  {i.short}
                </text>
              </Link>
            );
          })}

          {/* wildlife */}
          {creatures.map((c, n) => {
            const on = focus?.kind === "creature" && focus.c.id === c.id;
            return (
              <Link
                key={c.id}
                href={`/search?q=${encodeURIComponent(c.q)}`}
                aria-label={`${c.name}, ${c.where}. ${c.fact}`}
                onMouseEnter={() => setFocus({ kind: "creature", c })}
                onFocus={() => setFocus({ kind: "creature", c })}
                className="creature"
              >
                <g transform={`translate(${x(c.lng).toFixed(1)},${y(c.lat).toFixed(1)})`}>
                  <circle r="24" fill="#020c15" fillOpacity="0.55" stroke="#46e0cf" strokeOpacity={on ? 0.9 : 0.25} />
                  <g className="bob" style={{ ["--d" as string]: `${(n * 0.43) % 3}s` }}>
                    <GlyphArt g={c.glyph} />
                  </g>
                </g>
              </Link>
            );
          })}
        </svg>
        <p className="pointer-events-none absolute bottom-3 right-4 text-small text-muted">Schematic chart. Not for navigation.</p>
      </div>

      {/* side panel */}
      <aside className="lg:col-span-3" aria-live="polite">
        <div className="sticky top-6 bg-sand-2 p-6 bank-sm">
          {isl ? (
            <div key={isl.id} className="fade-in">
              <p className="text-small text-bank-2">Island group</p>
              <h3 className="mt-1 text-[30px] leading-tight tracking-[-0.03em]">{isl.name}</h3>
              <p className="mt-3 text-[16px]">{isl.character}</p>
              <p className="mt-3 text-[15px] text-muted tabular">{counts[isl.id] ?? 0} listings · {isl.airports.length} airport{isl.airports.length === 1 ? "" : "s"}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Link href={`/islands/${isl.id}`} className="btn btn-primary min-h-[42px]">
                  Explore {isl.short}
                </Link>
                <Link href={`/search?island=${isl.id}&q=restaurants`} className="btn btn-quiet min-h-[42px]">
                  Eat
                </Link>
                <Link href={`/search?island=${isl.id}&q=things+to+do`} className="btn btn-quiet min-h-[42px]">
                  Do
                </Link>
              </div>
            </div>
          ) : cr ? (
            <div key={cr.id} className="fade-in">
              <svg viewBox="-24 -24 48 48" className="h-16 w-16" aria-hidden>
                <GlyphArt g={cr.glyph} />
              </svg>
              <h3 className="mt-2 text-[28px] leading-tight tracking-[-0.03em]">{cr.name}</h3>
              <p className="mt-1 text-[15px] text-bank-2">{cr.where}</p>
              <p className="mt-3 text-[16px]">{cr.fact}</p>
              <Link href={`/search?q=${encodeURIComponent(cr.q)}`} className="btn btn-primary mt-5 min-h-[42px]">
                Find ways to see them
              </Link>
            </div>
          ) : (
            <div>
              <h3 className="text-[24px] leading-tight tracking-[-0.03em]">Point at anything</h3>
              <p className="mt-2 text-[16px] text-muted">Islands open their own page. Animals show where to see them.</p>
              <ul className="mt-5 grid grid-cols-2 gap-x-3 gap-y-3">
                {creatures.map((c) => (
                  <li key={c.id}>
                    <button type="button" onClick={() => setFocus({ kind: "creature", c })} className="flex w-full items-center gap-2 text-left text-[14px] transition-colors hover:text-bank-2">
                      <svg viewBox="-24 -24 48 48" className="h-7 w-7 shrink-0" aria-hidden>
                        <GlyphArt g={c.glyph} />
                      </svg>
                      {c.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
