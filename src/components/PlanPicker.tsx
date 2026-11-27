"use client";

import Link from "next/link";
import { useState } from "react";
import { PLANS } from "@/lib/plans";

// Plan names are the heading; the stage on the right shows the selected plan.
export default function PlanPicker() {
  const [sel, setSel] = useState(1);
  const p = PLANS[sel];
  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div role="tablist" aria-label="Listing plans" className="flex flex-col lg:col-span-6">
        {PLANS.map((x, i) => (
          <button
            key={x.id}
            role="tab"
            id={`plan-${x.id}`}
            aria-selected={i === sel}
            aria-controls="plan-stage"
            onClick={() => setSel(i)}
            onFocus={() => setSel(i)}
            className={`flex items-center gap-5 py-1 text-left text-[clamp(48px,6vw,104px)] font-semibold leading-[1.05] tracking-[-0.05em] transition-colors duration-200 ${i === sel ? "text-ink" : "text-muted hover:text-ink"}`}
          >
            <span className={`bank-bullet text-[0.3em] text-bank transition-opacity ${i === sel ? "opacity-100" : "opacity-0"}`} aria-hidden />
            {x.name}
          </button>
        ))}
      </div>
      <div id="plan-stage" role="tabpanel" aria-labelledby={`plan-${p.id}`} className="lg:col-span-5 lg:col-start-8">
        <div key={p.id} className="fade-in">
          <p className="flex items-baseline gap-3">
            <span className="text-[clamp(64px,8vw,132px)] font-semibold leading-none tracking-[-0.05em] tabular">${p.price}</span>
            <span className="text-[18px] text-muted">{p.period}</span>
          </p>
          <p className="mt-6 text-[18px]">{p.summary}</p>
          <ul className="mt-6 space-y-2">
            {p.includes.map((x) => (
              <li key={x} className="flex items-baseline gap-3 text-[17px]">
                <span className="bank-bullet text-bank" aria-hidden />
                {x}
              </li>
            ))}
          </ul>
          <Link href={p.id === "free" ? "#add" : `/signin?next=/dashboard&need=owner&plan=${p.id}`} className="btn btn-dark mt-8">
            {p.id === "free" ? "Add a free listing" : `Choose ${p.name}`}
          </Link>
          <p className="hint mt-3">Proposed launch pricing in Bahamian dollars (BSD, at par with USD). Cancel any time.</p>
        </div>
      </div>
    </div>
  );
}
