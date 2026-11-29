// A generated illustration for a listing that has no real photo.
// Deterministic: the same listing always gets the same picture, and no two
// listings look quite alike (time of day, palette, layout and motif details
// are all seeded from the listing's id). Pure SVG, rendered on the server,
// a few KB each. Always labelled "Illustration" where it is shown large, so
// nobody mistakes it for a photo of the actual business.

import type { Listing } from "@/lib/types";

type Motif = "plate" | "cup" | "shack" | "bar" | "lodging" | "beach" | "park" | "boat" | "reef" | "vehicle" | "plane" | "store" | "clinic" | "tools" | "office" | "civic" | "church" | "events";

const MOTIF: Record<string, Motif> = {
  restaurants: "plate", "bahamian-food": "plate", seafood: "plate", cafes: "cup", bars: "bar", "fish-fry": "shack", "food-trucks": "shack",
  hotels: "lodging", rentals: "lodging", "guest-houses": "lodging", "real-estate": "lodging",
  beaches: "beach", parks: "park", tours: "boat", "boat-rentals": "boat", fishing: "boat", marinas: "boat", ferries: "boat", "water-sports": "boat",
  diving: "reef", transportation: "vehicle", "car-rentals": "vehicle", "car-dealers": "vehicle", "auto-repair": "vehicle", delivery: "vehicle",
  airports: "plane", grocery: "store", shopping: "store", hardware: "store", "farm-supply": "store", pharmacies: "store",
  healthcare: "clinic", plumbers: "tools", electricians: "tools", "home-services": "tools", construction: "tools", utilities: "tools",
  lawyers: "office", banks: "office", professional: "office", jobs: "office", government: "civic", schools: "civic",
  community: "church", events: "events", entertainment: "events",
};

// Coastal motifs show sea and sand; inland ones a street.
const COASTAL = new Set<Motif>(["plate", "shack", "bar", "lodging", "beach", "boat", "plane", "events"]);

const SKIES = [
  { top: "#9fd8f0", bottom: "#e6f6fb", sun: "#fff3c4", sea: "#2fb5c9", deep: "#1a8aa8" }, // morning
  { top: "#5fc2ea", bottom: "#d4f1fb", sun: "#fffbe6", sea: "#1fb3c4", deep: "#0e7f9e" }, // noon
  { top: "#f6b17a", bottom: "#fde3c2", sun: "#fff0b3", sea: "#2a9fb5", deep: "#176f8f" }, // golden hour
  { top: "#7b6fb8", bottom: "#f4a98a", sun: "#ffd58a", sea: "#2f7fa3", deep: "#1d5577" }, // dusk
];
const PASTELS = ["#f7b7c3", "#fde49c", "#a8e0d1", "#b9d7f5", "#f9c99b", "#d9c4f0", "#f4a6a6", "#c8e6a0"];
const ACCENTS = ["#e8505b", "#2a9d8f", "#f4a261", "#3d5a80", "#e76f51", "#6a4c93"];

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
function rng(seed: number) {
  let a = seed || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function Palm({ x, y, s = 1, flip = false }: { x: number; y: number; s?: number; flip?: boolean }) {
  const d = flip ? -1 : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * d} ${s})`}>
      <path d="M0 0 C4 -20 2 -40 10 -58" stroke="#7a5a3a" strokeWidth="4" fill="none" strokeLinecap="round" />
      <g fill="#2f8f5b">
        <path d="M10 -58 C-6 -66 -22 -60 -28 -50 C-14 -56 -2 -56 10 -58Z" />
        <path d="M10 -58 C24 -70 40 -66 46 -56 C32 -60 22 -60 10 -58Z" />
        <path d="M10 -58 C2 -78 14 -88 24 -88 C16 -80 12 -70 10 -58Z" />
        <path d="M10 -58 C26 -58 38 -48 40 -38 C30 -48 20 -52 10 -58Z" />
        <path d="M10 -58 C-4 -52 -14 -42 -14 -32 C-6 -44 2 -50 10 -58Z" />
      </g>
    </g>
  );
}

function Motif({ m, cat, r, pastel, accent }: { m: Motif; cat: string; r: () => number; pastel: string; accent: string }) {
  const cx = 110 + r() * 100;
  switch (m) {
    case "plate":
      return (
        <g>
          <rect x="40" y="128" width="240" height="10" rx="3" fill="#a9744f" />
          <rect x="56" y="138" width="8" height="40" fill="#8a5d3d" />
          <rect x="256" y="138" width="8" height="40" fill="#8a5d3d" />
          <ellipse cx={cx} cy="122" rx="46" ry="10" fill="#ffffff" stroke="#e4e4e4" />
          {cat === "seafood" ? (
            <path d={`M${cx - 26} 118 q20 -14 40 0 l10 -7 v14 l-10 -7 q-20 14 -40 0z`} fill={accent} />
          ) : (
            <g>
              <ellipse cx={cx - 14} cy="116" rx="16" ry="6" fill="#f2c14e" />
              <ellipse cx={cx + 12} cy="116" rx="14" ry="6" fill="#b5651d" />
              <circle cx={cx + 30} cy="114" r="4" fill="#6cbf4a" />
            </g>
          )}
          <rect x={cx + 54} y="100" width="12" height="22" rx="2" fill="#ffffffaa" stroke="#d8d8d8" />
        </g>
      );
    case "cup":
      return (
        <g>
          <rect x="20" y="120" width="280" height="60" fill={pastel} />
          <rect x="20" y="116" width="280" height="8" fill="#b88a5c" />
          <path d={`M${cx - 22} 84 h44 l-6 34 h-32z`} fill="#ffffff" stroke="#ddd" />
          <path d={`M${cx + 21} 92 q14 2 10 14 q-4 8 -12 6`} stroke="#ddd" strokeWidth="4" fill="none" />
          <ellipse cx={cx} cy="86" rx="21" ry="4" fill="#6b3e26" />
          <path d={`M${cx - 6} 76 q-6 -10 2 -18 M${cx + 6} 76 q-6 -10 2 -18`} stroke="#ffffffcc" strokeWidth="2.5" fill="none" />
          <circle cx={cx + 70} cy="112" r="10" fill="#f2c14e" />
        </g>
      );
    case "shack":
    case "bar": {
      const n = m === "shack" ? 3 : 1;
      return (
        <g>
          {Array.from({ length: n }).map((_, i) => {
            const x = 40 + i * 86 + (n === 1 ? 70 : 0);
            const c = PASTELS[(hash(cat) + i * 3) % PASTELS.length];
            return (
              <g key={i}>
                <rect x={x} y="88" width="76" height="52" fill={c} />
                <path d={`M${x - 6} 90 L${x + 38} 66 L${x + 82} 90Z`} fill={m === "bar" ? "#c9a46b" : accent} />
                {Array.from({ length: 6 }).map((__, j) => (
                  <rect key={j} x={x + j * 13} y="92" width="7" height="10" fill={j % 2 ? "#fff" : accent} />
                ))}
                <rect x={x + 10} y="110" width="56" height="18" fill="#00000022" />
              </g>
            );
          })}
          {m === "shack" && <path d="M30 70 Q160 96 300 70" stroke="#5b4636" strokeWidth="1" fill="none" />}
          {m === "shack" && Array.from({ length: 11 }).map((_, i) => <circle key={i} cx={36 + i * 26} cy={72 + Math.sin(i / 1.7) * 6 + 6} r="2.6" fill="#ffd166" />)}
          {m === "bar" && <path d={`M${cx + 60} 120 l10 0 l-3 16 h-4z`} fill="#f4a261" stroke="#fff" />}
        </g>
      );
    }
    case "lodging": {
      const tall = cat === "hotels";
      const w = tall ? 120 : 92;
      const h = tall ? 84 : 58;
      const x = cx - w / 2;
      const y = 138 - h;
      return (
        <g>
          <rect x={x} y={y} width={w} height={h} fill={pastel} />
          <path d={`M${x - 8} ${y + 2} L${x + w / 2} ${y - 22} L${x + w + 8} ${y + 2}Z`} fill={accent} />
          {Array.from({ length: tall ? 3 : 2 }).flatMap((_, row) =>
            Array.from({ length: tall ? 5 : 3 }).map((__, col) => <rect key={`${row}-${col}`} x={x + 10 + col * (tall ? 22 : 28)} y={y + 10 + row * 24} width="12" height="14" fill="#ffffffcc" />),
          )}
          {tall && <rect x={x - 30} y="140" width={w + 60} height="10" rx="5" fill="#6fd3e6" />}
          {cat === "real-estate" && <rect x={x + w + 14} y="112" width="20" height="14" fill="#fff" stroke={accent} />}
        </g>
      );
    }
    case "beach":
      return (
        <g>
          <path d={`M${cx - 10} 150 l40 -6`} stroke="#00000033" strokeWidth="3" />
          <path d={`M${cx} 150 l0 -40`} stroke="#8a5d3d" strokeWidth="2" />
          <path d={`M${cx - 26} 112 q26 -22 52 0z`} fill={accent} />
          <rect x={cx + 30} y="140" width="30" height="5" rx="2" fill="#fff" />
        </g>
      );
    case "park":
      return (
        <g>
          {Array.from({ length: 6 }).map((_, i) => {
            const x = 30 + i * 50 + r() * 16;
            const h = 50 + r() * 30;
            return <path key={i} d={`M${x} 140 l14 -${h} l14 ${h}z`} fill={i % 2 ? "#2f7d4f" : "#3f9a5e"} />;
          })}
          <path d="M20 150 Q160 138 300 152" stroke="#c9a46b" strokeWidth="6" fill="none" />
        </g>
      );
    case "boat": {
      const big = cat === "ferries";
      const n = cat === "marinas" || cat === "boat-rentals" ? 3 : 1;
      return (
        <g>
          {Array.from({ length: n }).map((_, i) => {
            const x = (n === 1 ? cx : 70 + i * 80) - 30;
            const y = 122 + (i % 2) * 6;
            return (
              <g key={i}>
                <path d={`M${x} ${y} h${big ? 90 : 60} l-10 14 h-${big ? 70 : 40}z`} fill="#ffffff" stroke="#2b4a6b" strokeWidth="1.5" />
                <rect x={x + 14} y={y - (big ? 16 : 10)} width={big ? 46 : 22} height={big ? 16 : 10} fill={big ? accent : "#e9f3f7"} />
                {(cat === "marinas" || cat === "tours") && <path d={`M${x + 30} ${y} v-46 l22 40z`} fill="#fff" stroke="#2b4a6b" />}
                {cat === "fishing" && <path d={`M${x + 50} ${y - 2} q30 -40 60 -10`} stroke="#333" strokeWidth="1" fill="none" />}
              </g>
            );
          })}
          {cat === "marinas" && <rect x="20" y="146" width="280" height="6" fill="#a9744f" />}
          {cat === "tours" && <ellipse cx={cx + 70} cy="142" rx="12" ry="7" fill="#f6b8c2" />}
          {cat === "water-sports" && <path d={`M${cx + 60} 136 l40 -4 l-2 6z`} fill={accent} />}
        </g>
      );
    }
    case "reef":
      return (
        <g>
          {Array.from({ length: 7 }).map((_, i) => {
            const x = 20 + i * 44 + r() * 10;
            const c = ["#f28482", "#f6bd60", "#84a59d", "#f5cac3", "#e76f51"][i % 5];
            return <path key={i} d={`M${x} 180 q-6 -30 6 -46 q10 -12 4 -28 q14 12 6 30 q10 10 4 44z`} fill={c} />;
          })}
          {Array.from({ length: 5 }).map((_, i) => {
            const x = 40 + r() * 240;
            const y = 50 + r() * 60;
            return <path key={i} d={`M${x} ${y} q10 -7 20 0 l6 -5 v10 l-6 -5 q-10 7 -20 0z`} fill={ACCENTS[i % ACCENTS.length]} />;
          })}
        </g>
      );
    case "vehicle": {
      const van = cat === "delivery" || cat === "transportation";
      const w = van ? 92 : 76;
      const x = cx - w / 2;
      return (
        <g>
          {cat === "auto-repair" && <path d="M40 60 h240 v84 h-240z" fill="#d9dde3" />}
          {cat === "auto-repair" && <rect x="56" y="74" width="208" height="70" fill="#4b5563" />}
          <path d={`M${x} 140 v-18 q0 -6 6 -8 l12 -${van ? 18 : 12} h${van ? 58 : 36} q8 0 10 8 l${van ? 0 : 8} ${van ? 18 : 12} q8 2 8 10 v8z`} fill={accent} />
          <rect x={x + 22} y={van ? 100 : 106} width={van ? 22 : 16} height="10" fill="#dff4fb" />
          <rect x={x + (van ? 48 : 40)} y={van ? 100 : 106} width={van ? 22 : 16} height="10" fill="#dff4fb" />
          <circle cx={x + 18} cy="142" r="8" fill="#222" />
          <circle cx={x + w - 14} cy="142" r="8" fill="#222" />
        </g>
      );
    }
    case "plane":
      return (
        <g>
          <rect x="20" y="138" width="280" height="10" fill="#9aa3ab" />
          <g transform={`translate(${cx} 112)`}>
            <path d="M-50 0 h90 q14 0 14 6 q0 6 -14 6 h-90z" fill="#f8fafc" stroke="#94a3b8" />
            <path d="M-6 4 l-26 26 h12 l30 -24z" fill="#cbd5e1" />
            <path d="M-46 0 l-8 -16 h10 l12 16z" fill={accent} />
          </g>
        </g>
      );
    case "store":
    case "clinic": {
      const x = cx - 70;
      return (
        <g>
          <rect x={x} y="74" width="140" height="66" fill={m === "clinic" ? "#f8fafc" : pastel} />
          {m === "store" &&
            Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M${x + i * 17.5} 74 h17.5 v14 q-8.75 8 -17.5 0z`} fill={i % 2 ? "#fff" : accent} />)}
          <rect x={x + 12} y="96" width="54" height="36" fill="#dff4fb" stroke="#ffffff" />
          <rect x={x + 82} y="98" width="40" height="42" fill="#6b4f3a" />
          {(m === "clinic" || cat === "pharmacies") && (
            <g transform={`translate(${x + 102} 62)`}>
              <rect x="-14" y="-4" width="28" height="8" fill="#16a34a" />
              <rect x="-4" y="-14" width="8" height="28" fill="#16a34a" />
            </g>
          )}
          {cat === "grocery" && [0, 1, 2].map((i) => <circle key={i} cx={x + 24 + i * 14} cy="124" r="6" fill={["#f4a261", "#e63946", "#90be6d"][i]} />)}
          {cat === "hardware" && <path d={`M${x + 24} 124 l24 -18 l4 4 l-24 18z`} fill="#555" />}
        </g>
      );
    }
    case "tools":
      return (
        <g>
          {cat === "construction" &&
            Array.from({ length: 4 }).flatMap((_, row) =>
              Array.from({ length: 6 }).map((__, col) => <rect key={`${row}${col}`} x={cx - 80 + col * 26 + (row % 2) * 13} y={136 - row * 14} width="24" height="12" fill="#bfc3c7" stroke="#9ca3af" />),
            )}
          {cat === "utilities" && (
            <g>
              <rect x={cx - 3} y="50" width="6" height="92" fill="#7a5a3a" />
              <rect x={cx - 30} y="60" width="60" height="5" fill="#7a5a3a" />
              <path d={`M${cx - 30} 62 Q${cx - 120} 90 -10 70 M${cx + 30} 62 Q${cx + 120} 90 340 70`} stroke="#333" strokeWidth="1" fill="none" />
            </g>
          )}
          {cat !== "construction" && cat !== "utilities" && (
            <g>
              <rect x={cx - 50} y="104" width="100" height="36" rx="4" fill={accent} />
              <rect x={cx - 20} y="96" width="40" height="10" rx="3" fill="none" stroke="#333" strokeWidth="4" />
              <path d={`M${cx + 60} 140 l40 -40 a10 10 0 1 1 8 8 l-40 40z`} fill="#9ca3af" />
              {cat === "electricians" && <path d={`M${cx - 4} 60 l-14 26 h12 l-6 22 l22 -30 h-12 l8 -18z`} fill="#facc15" />}
              {cat === "plumbers" && <path d={`M${cx - 110} 80 h40 v40 h30`} stroke="#94a3b8" strokeWidth="8" fill="none" />}
            </g>
          )}
        </g>
      );
    case "office": {
      const x = cx - 60;
      const cols = cat === "banks" || cat === "lawyers";
      return (
        <g>
          <rect x={x} y={cols ? 80 : 56} width="120" height={cols ? 60 : 84} fill={cols ? "#f1ece2" : "#cfe3ef"} />
          {cols && <path d={`M${x - 8} 82 L${x + 60} 58 L${x + 128} 82Z`} fill="#e2d8c3" />}
          {cols
            ? [0, 1, 2, 3, 4].map((i) => <rect key={i} x={x + 10 + i * 22} y="88" width="8" height="50" fill="#fff" />)
            : Array.from({ length: 4 }).flatMap((_, row) => [0, 1, 2, 3].map((col) => <rect key={`${row}${col}`} x={x + 10 + col * 28} y={64 + row * 18} width="20" height="10" fill="#ffffffaa" />))}
        </g>
      );
    }
    case "civic":
    case "church": {
      const x = cx - 64;
      const church = m === "church";
      return (
        <g>
          <rect x={x} y="80" width="128" height="60" fill={church ? "#ffffff" : "#f6b8c2"} />
          <path d={`M${x - 6} 82 L${x + 64} 56 L${x + 134} 82Z`} fill={church ? "#9ca3af" : "#ffffff"} />
          {church ? (
            <g>
              <rect x={x + 54} y="30" width="20" height="30" fill="#fff" />
              <path d={`M${x + 54} 30 l10 -16 l10 16z`} fill="#9ca3af" />
              <path d={`M${x + 64} 2 v12 M${x + 58} 6 h12`} stroke="#9ca3af" strokeWidth="2" />
            </g>
          ) : (
            [0, 1, 2, 3, 4].map((i) => <rect key={i} x={x + 12 + i * 24} y="86" width="8" height="52" fill="#fff" />)
          )}
          {cat === "schools" && <rect x={x + 140} y="118" width="30" height="22" fill="#fde68a" />}
        </g>
      );
    }
    case "events":
      return (
        <g>
          <path d="M10 60 Q160 96 310 60" stroke="#5b4636" strokeWidth="1" fill="none" />
          {Array.from({ length: 13 }).map((_, i) => <circle key={i} cx={16 + i * 24} cy={62 + Math.sin(i / 2) * 8 + 8} r="3" fill={ACCENTS[i % ACCENTS.length]} />)}
          {Array.from({ length: 5 }).map((_, i) => {
            const x = 50 + i * 52;
            return <path key={i} d={`M${x} 140 l12 -40 l12 40z M${x + 12} 100 l-16 -18 M${x + 12} 100 l16 -18 M${x + 12} 100 v-22`} fill={ACCENTS[(i + 2) % ACCENTS.length]} stroke={ACCENTS[(i + 3) % ACCENTS.length]} strokeWidth="3" />;
          })}
        </g>
      );
  }
}

export default function ListingArt({ l, className = "", label = false }: { l: Pick<Listing, "id" | "name" | "categoryId">; className?: string; label?: boolean }) {
  const seed = hash(l.id + l.name);
  const r = rng(seed);
  const m = MOTIF[l.categoryId] ?? "beach";
  const sky = SKIES[Math.floor(r() * SKIES.length)];
  const pastel = PASTELS[Math.floor(r() * PASTELS.length)];
  const accent = ACCENTS[Math.floor(r() * ACCENTS.length)];
  const sunX = 30 + r() * 260;
  const coastal = COASTAL.has(m);
  const palms = coastal ? Math.floor(r() * 3) : 0;
  const gid = `g${seed.toString(36)}`;
  const underwater = m === "reef";
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" className="block h-full w-full" role="img" aria-label={`Illustration for ${l.name}`}>
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={underwater ? sky.sea : sky.top} />
            <stop offset="1" stopColor={underwater ? sky.deep : sky.bottom} />
          </linearGradient>
        </defs>
        <rect width="320" height="180" fill={`url(#${gid})`} />
        {!underwater && <circle cx={sunX} cy={40 + r() * 20} r={14 + r() * 8} fill={sky.sun} opacity="0.95" />}
        {!underwater && (
          <g fill="#ffffff" opacity="0.7">
            <ellipse cx={(sunX + 120) % 320} cy="34" rx="26" ry="7" />
            <ellipse cx={(sunX + 200) % 320} cy="52" rx="18" ry="5" />
          </g>
        )}
        {underwater && Array.from({ length: 6 }).map((_, i) => <circle key={i} cx={30 + i * 50} cy={20 + (i % 3) * 12} r="3" fill="#ffffff55" />)}
        {coastal && !underwater && (
          <g>
            <rect y="96" width="320" height="34" fill={sky.sea} />
            <path d="M0 104 q20 -4 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#ffffff66" strokeWidth="2" fill="none" />
            <path d="M0 130 Q80 120 160 128 T320 126 V180 H0Z" fill="#f3e3c3" />
          </g>
        )}
        {!coastal && !underwater && (
          <g>
            <rect y="120" width="320" height="60" fill="#d8d2c4" />
            <rect y="148" width="320" height="32" fill="#6b7280" />
            <path d="M0 164 h320" stroke="#f8f5ef" strokeWidth="2" strokeDasharray="14 12" />
          </g>
        )}
        {palms > 0 && <Palm x={20 + r() * 30} y={150} s={0.9 + r() * 0.3} />}
        {palms > 1 && <Palm x={270 + r() * 30} y={148} s={0.8 + r() * 0.3} flip />}
        <Motif m={m} cat={l.categoryId} r={r} pastel={pastel} accent={accent} />
      </svg>
      {label && <span className="absolute bottom-2 left-2 rounded bg-black/55 px-2 py-0.5 text-[12px] font-medium text-white">Illustration</span>}
    </div>
  );
}
