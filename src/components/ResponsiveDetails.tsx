"use client";

import { useEffect, useRef } from "react";

// A <details> that is collapsed on phones and always open on desktop.
export default function ResponsiveDetails({ summary, children, className }: { summary: React.ReactNode; children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => {
      if (ref.current && mq.matches) ref.current.open = true;
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return (
    <details ref={ref} className={`group ${className ?? ""}`}>
      <summary className="mb-4 flex min-h-[48px] cursor-pointer list-none items-center justify-between bg-sand-2 px-4 text-[17px] font-medium lg:hidden [&::-webkit-details-marker]:hidden">
        {summary} <span aria-hidden className="transition-transform group-open:rotate-45">+</span>
      </summary>
      {children}
    </details>
  );
}
