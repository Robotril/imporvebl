"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export interface IslandRow {
  id: string;
  name: string;
  character: string;
  count: number;
  photo?: { src: string; alt: string; position?: string };
}

// Index with preview: pointing at an island brings its picture into one fixed
// frame and dims the other names. On touch screens each row shows its picture inline.
export default function IslandIndex({ rows }: { rows: IslandRow[] }) {
  const [active, setActive] = useState(0);
  const a = rows[active];
  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
      <ul className="lg:col-span-7" onMouseLeave={() => undefined}>
        {rows.map((r, i) => (
          <li key={r.id}>
            <Link
              href={`/islands/${r.id}`}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              className={`group flex items-baseline justify-between gap-6 py-2 transition-colors duration-200 lg:py-1.5 ${i === active ? "text-sand" : "text-sand lg:text-bank-2"}`}
            >
              <span className="flex items-baseline gap-4">
                <span className={`bank-bullet translate-y-[-0.1em] text-bank transition-opacity duration-200 ${i === active ? "opacity-100" : "opacity-0"}`} aria-hidden />
                <span className="text-[clamp(32px,4.4vw,68px)] font-semibold leading-[1.02] tracking-[-0.045em]">{r.name}</span>
              </span>
              <span className="hidden text-[15px] tabular sm:inline">{r.count} listings</span>
            </Link>
            {r.photo && (
              <div className="relative mb-4 mt-2 aspect-[16/9] overflow-hidden bank-sm lg:hidden">
                <Image src={r.photo.src} alt={r.photo.alt} fill sizes="100vw" className="object-cover" />
              </div>
            )}
          </li>
        ))}
      </ul>
      <div className="hidden lg:col-span-5 lg:block">
        <div className="sticky top-8">
          <div className="relative aspect-[4/5] overflow-hidden bg-ocean-3 bank">
            {rows.map((r, i) =>
              r.photo ? (
                <Image key={r.id} src={r.photo.src} alt={i === active ? r.photo.alt : ""} fill sizes="40vw" className={`object-cover transition-opacity duration-[240ms] ${i === active ? "opacity-100" : "opacity-0"}`} style={{ objectPosition: r.photo.position }} priority={i === 0} />
              ) : null,
            )}
          </div>
          <p className="mt-5 text-lead text-sand">{a.character}</p>
          <Link href={`/islands/${a.id}`} className="link mt-3 inline-block text-[17px] font-medium text-bank-2">
            Explore {a.name}
          </Link>
        </div>
      </div>
    </div>
  );
}
