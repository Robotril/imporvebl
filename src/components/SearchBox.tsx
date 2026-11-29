"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { islands } from "@/lib/data/islands";

interface Suggestion {
  type: "category" | "place" | "business" | "popular";
  label: string;
  detail?: string;
  q?: string;
  island?: string;
  href?: string;
}

const TYPE_LABEL: Record<Suggestion["type"], string> = { category: "Category", place: "Place", business: "Business", popular: "Popular search" };

export default function SearchBox({
  defaultQuery = "",
  defaultIsland = "",
  size = "lg",
  tone = "dark",
  autoFocus,
  placeholder = "Search anything in The Bahamas",
  examples,
}: {
  defaultQuery?: string;
  defaultIsland?: string;
  size?: "xl" | "lg" | "md";
  tone?: "dark" | "light";
  autoFocus?: boolean;
  placeholder?: string;
  /** Example searches that cycle in the empty field. */
  examples?: string[];
}) {
  const router = useRouter();
  const [q, setQ] = useState(defaultQuery);
  const [island, setIsland] = useState(defaultIsland);
  const [items, setItems] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [pending, setPending] = useState(false);
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const boxRef = useRef<HTMLFormElement>(null);
  const reqId = useRef(0);
  const [hint, setHint] = useState(placeholder);
  const [focused, setFocused] = useState(false);

  // Cycle example searches in the empty, unfocused field (one tiny update every 2.8 s).
  useEffect(() => {
    if (!examples?.length || q || focused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let i = 0;
    const id = setInterval(() => {
      setHint(`Try “${examples[i % examples.length]}”`);
      i++;
    }, 2800);
    return () => clearInterval(id);
  }, [examples, q, focused]);

  useEffect(() => setQ(defaultQuery), [defaultQuery]);
  useEffect(() => setIsland(defaultIsland), [defaultIsland]);

  useEffect(() => {
    if (!open) return;
    const id = ++reqId.current;
    const t = setTimeout(async () => {
      try {
        const p = new URLSearchParams({ q });
        if (island) p.set("island", island);
        const res = await fetch(`/api/suggest?${p}`);
        if (!res.ok) return;
        const data = (await res.json()) as { suggestions: Suggestion[] };
        if (id === reqId.current) {
          setItems(data.suggestions);
          setActive(-1);
        }
      } catch {
        /* suggestions are optional */
      }
    }, 90);
    return () => clearTimeout(t);
  }, [q, island, open]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  function go(query: string, isl = island) {
    const p = new URLSearchParams();
    if (query.trim()) p.set("q", query.trim());
    if (isl) p.set("island", isl);
    setOpen(false);
    setPending(true);
    router.push(`/search?${p}`);
    setTimeout(() => setPending(false), 1500);
  }

  function choose(s: Suggestion) {
    if (s.href) {
      setOpen(false);
      router.push(s.href);
      return;
    }
    setQ(s.q ?? s.label);
    go(s.q ?? s.label, s.island ?? island);
  }

  const dark = tone === "dark";
  const h = size === "xl" ? "h-[68px] md:h-[84px]" : size === "lg" ? "h-16 md:h-[72px]" : "h-14";

  return (
    <form
      ref={boxRef}
      role="search"
      className="relative w-full"
      onSubmit={(e) => {
        e.preventDefault();
        if (open && active >= 0 && items[active]) choose(items[active]);
        else go(q);
      }}
    >
      <div className={`flex w-full flex-col gap-2 sm:flex-row sm:gap-0 ${dark ? "" : ""}`}>
        <div className={`relative flex w-full flex-none items-center bg-paper ring-1 ring-sand-3 focus-within:ring-2 focus-within:ring-bank-ink sm:flex-1 ${h}`}>
          <svg aria-hidden viewBox="0 0 24 24" className="ml-4 h-5 w-5 flex-none text-muted" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <label htmlFor={`${listId}-q`} className="sr-only">
            Search The Bahamas
          </label>
          <input
            ref={inputRef}
            id={`${listId}-q`}
            name="q"
            type="search"
            autoComplete="off"
            autoFocus={autoFocus}
            role="combobox"
            aria-expanded={open && items.length > 0}
            aria-controls={`${listId}-list`}
            aria-activedescendant={active >= 0 ? `${listId}-opt-${active}` : undefined}
            aria-autocomplete="list"
            value={q}
            placeholder={focused || !examples ? placeholder : hint}
            onChange={(e) => {
              setQ(e.target.value);
              setOpen(true);
            }}
            onFocus={() => {
              setOpen(true);
              setFocused(true);
            }}
            onBlur={() => setFocused(false)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setOpen(true);
                setActive((a) => Math.min(items.length - 1, a + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(-1, a - 1));
              } else if (e.key === "Escape" && open && items.length) {
                // close the suggestions without clearing what was typed
                e.preventDefault();
                setOpen(false);
              }
            }}
            className={`h-full min-w-0 flex-1 bg-transparent px-3 text-ink placeholder:text-muted focus:outline-none ${size === "xl" ? "text-[18px] md:text-[22px]" : "text-[17px] md:text-lg"}`}
          />
          <label htmlFor={`${listId}-island`} className="sr-only">
            Island
          </label>
          <select
            id={`${listId}-island`}
            value={island}
            onChange={(e) => setIsland(e.target.value)}
            className="hidden h-full max-w-[13rem] cursor-pointer bg-sand-2 pl-4 pr-8 text-[15px] font-medium text-ink focus:outline-none sm:block"
          >
            <option value="">All islands</option>
            {islands.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex gap-2 sm:contents">
          <select
            aria-label="Island"
            value={island}
            onChange={(e) => setIsland(e.target.value)}
            className="field h-12 flex-1 sm:hidden"
          >
            <option value="">All islands</option>
            {islands.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name}
              </option>
            ))}
          </select>
          <button type="submit" className={`btn btn-primary ${size === "xl" ? "sm:h-auto sm:min-h-0 sm:px-10 md:text-xl" : size === "lg" ? "sm:h-auto sm:min-h-0 sm:px-8 md:text-lg" : "sm:px-6"} sm:rounded-none`} disabled={pending}>
            {pending ? "Searching…" : "Search"}
          </button>
        </div>
      </div>

      {open && items.length > 0 && (
        <ul data-ui id={`${listId}-list`} role="listbox" className="fade-in absolute left-0 right-0 top-full z-40 mt-2 max-h-[70vh] overflow-auto bg-paper py-2 text-ink shadow-[0_18px_50px_-12px_rgba(10,44,74,0.45)]">
          {!q && <li className="px-4 pb-1 pt-1 text-small text-muted">Try one of these</li>}
          {items.map((s, i) => (
            <li
              key={`${s.type}-${s.label}`}
              id={`${listId}-opt-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => {
                e.preventDefault();
                choose(s);
              }}
              onMouseEnter={() => setActive(i)}
              className={`flex cursor-pointer items-baseline justify-between gap-4 px-4 py-2.5 ${i === active ? "bg-sand-2" : ""}`}
            >
              <span className="flex items-baseline gap-3">
                <span className="bank-bullet text-bank" aria-hidden />
                <span className="font-medium">{s.label}</span>
                {s.detail && s.type !== "category" && <span className="text-small text-muted">{s.detail}</span>}
              </span>
              <span className="text-small text-muted">{TYPE_LABEL[s.type]}</span>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
