import Link from "next/link";
import { islands } from "@/lib/data/islands";
import { places } from "@/lib/data/places";

// The hero: a night nautical chart of the whole archipelago.
// Shallow banks glow around each island (stacked strokes, drawn once, static),
// a latitude/longitude grid gives the chart its instrument feel, real public
// places pulse as soundings, and one sonar sweep turns slowly over it all.
// Cost: one static SVG + two CSS transform/opacity animations. No JS.

const B = { minLng: -79.6, maxLng: -72.4, minLat: 20.6, maxLat: 27.4 };
const W = 1000;
const k = Math.cos((((B.minLat + B.maxLat) / 2) * Math.PI) / 180);
const H = Math.round((W * (B.maxLat - B.minLat)) / ((B.maxLng - B.minLng) * k));
const x = (lng: number) => ((lng - B.minLng) / (B.maxLng - B.minLng)) * W;
const y = (lat: number) => ((B.maxLat - lat) / (B.maxLat - B.minLat)) * H;
const pts = (ring: [number, number][]) => ring.map(([lng, lat]) => `${x(lng).toFixed(1)},${y(lat).toFixed(1)}`).join(" ");

const SOUNDINGS = ["pl-fish-fry", "pl-pink-sands", "pl-pig-beach", "pl-deans", "pl-lucayan-np", "pl-elbow-reef", "pl-inagua-np", "pl-bimini-road", "pl-hermitage", "pl-andros-reef", "pl-glass-window", "pl-dixon-hill"];

export default function SonarChart({ counts, decorative = false }: { counts: Map<string, number>; decorative?: boolean }) {
  const soundings = places.filter((p) => SOUNDINGS.includes(p.id));
  const latLines = [21, 22, 23, 24, 25, 26, 27];
  const lngLines = [-79, -78, -77, -76, -75, -74, -73];
  return (
    <div className="relative">
      {/* the sweep: one rotating layer, clipped to a circle */}
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[118%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full">
        <div className="sonar-sweep absolute inset-0 rounded-full" />
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="relative block h-auto w-full" role={decorative ? undefined : "img"} aria-hidden={decorative || undefined} aria-label={decorative ? undefined : "Chart of the Bahamas archipelago. Select an island to explore it."}>
        {/* chart grid */}
        <g stroke="#46e0cf" strokeOpacity="0.09" strokeWidth="1">
          {latLines.map((l) => (
            <line key={l} x1="0" x2={W} y1={y(l)} y2={y(l)} />
          ))}
          {lngLines.map((l) => (
            <line key={l} y1="0" y2={H} x1={x(l)} x2={x(l)} />
          ))}
        </g>
        <g fill="#94adbb" fillOpacity="0.55" fontSize="13" className="tabular" display={decorative ? "none" : undefined}>
          {latLines.map((l) => (
            <text key={l} x="8" y={y(l) - 6}>
              {l}°N
            </text>
          ))}
          {lngLines.map((l) => (
            <text key={l} x={x(l) + 6} y={H - 10}>
              {Math.abs(l)}°W
            </text>
          ))}
        </g>

        {/* banks: three widening halos, then the land */}
        <g strokeLinejoin="round" fill="none" stroke="#46e0cf">
          {islands.flatMap((i) => i.shape.map((r, n) => <polygon key={`h1${i.id}${n}`} points={pts(r)} strokeWidth="34" strokeOpacity="0.05" />))}
          {islands.flatMap((i) => i.shape.map((r, n) => <polygon key={`h2${i.id}${n}`} points={pts(r)} strokeWidth="18" strokeOpacity="0.09" />))}
          {islands.flatMap((i) => i.shape.map((r, n) => <polygon key={`h3${i.id}${n}`} points={pts(r)} strokeWidth="8" strokeOpacity="0.16" />))}
        </g>
        {islands.map((i) => (
          <Link key={i.id} href={`/islands/${i.id}`} aria-label={`${i.name}: ${counts.get(i.id) ?? 0} listings`} className="chart-island" tabIndex={decorative ? -1 : undefined}>
            {i.shape.map((r, n) => (
              <polygon key={n} points={pts(r)} strokeWidth="2" strokeLinejoin="round" />
            ))}
            {!decorative && (
              <text x={x(i.lng) + 16} y={y(i.lat) + 4} fontSize="15" fontWeight="500" fill="#eef3f1" fillOpacity="0.8">
                {i.short}
              </text>
            )}
          </Link>
        ))}

        {/* soundings: real public places */}
        {soundings.map((p, n) => {
          const loc = p.locations[0];
          return (
            <Link key={p.id} href={`/business/${p.slug}`} aria-label={p.name} tabIndex={decorative ? -1 : undefined}>
              <g transform={`translate(${x(loc.lng).toFixed(1)},${y(loc.lat).toFixed(1)})`}>
                <title>{p.name}</title>
                <circle r="16" fill="#ffcb5c" className="ping" style={{ ["--d" as string]: `${(n * 0.37) % 2.4}s` }} />
                <circle r="5" fill="#ffcb5c" />
              </g>
            </Link>
          );
        })}
      </svg>
    </div>
  );
}
