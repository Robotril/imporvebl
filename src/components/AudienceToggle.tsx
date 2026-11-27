"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import type { Audience } from "@/lib/types";

// A personalisation preference, never a restriction: it changes suggestions,
// homepage emphasis and a small ranking nudge.
export default function AudienceToggle({ value, tone = "dark" }: { value: Audience; tone?: "dark" | "light" }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const set = (a: Audience) => {
    document.cookie = `bs_audience=${a}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
    start(() => router.refresh());
  };
  const dark = tone === "dark";
  return (
    <div role="radiogroup" aria-label="Discover The Bahamas as" className={`inline-flex items-center gap-1 p-1 ${dark ? "bg-ocean-2" : "bg-sand-2"} ${pending ? "opacity-70" : ""}`}>
      {(
        [
          ["visitor", "I'm visiting"],
          ["local", "I live here"],
        ] as const
      ).map(([a, label]) => {
        const on = value === a;
        return (
          <button
            key={a}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => set(a)}
            className={`min-h-[40px] px-4 text-[15px] font-medium transition-colors duration-200 ${on ? (dark ? "bg-sand text-ocean" : "bg-ocean text-sand") : dark ? "text-sand hover:bg-ocean-3" : "text-ink hover:bg-sand-3"}`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
