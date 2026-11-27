"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const NAV = [
  { href: "/islands", label: "Explore" },
  { href: "/businesses", label: "Businesses" },
  { href: "/search?q=things+to+do", label: "Things to Do" },
  { href: "/events", label: "Events" },
  { href: "/deals", label: "Deals" },
  { href: "/ask", label: "Ask The Bahamas" },
  { href: "/list-your-business", label: "List Your Business" },
];

export default function MobileNav({ dark, account }: { dark: boolean; account: { href: string; label: string } }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);
  return (
    <div className="lg:hidden">
      <button type="button" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((o) => !o)} className={`flex h-11 w-11 items-center justify-center ${dark ? "text-sand" : "text-ink"}`}>
        <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M3 7h18M3 12h18M3 17h18" />}
        </svg>
      </button>
      {open && (
        <div id="mobile-menu" className="fade-in fixed inset-x-0 bottom-0 top-[72px] z-50 overflow-auto bg-ocean px-4 pb-10 pt-6 text-sand">
          <nav aria-label="Mobile" className="flex flex-col">
            {[...NAV, account].map((n) => (
              <Link key={n.href + n.label} href={n.href} className="py-3 text-[28px] font-semibold tracking-[-0.03em] hover:text-bank-2">
                {n.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </div>
  );
}
