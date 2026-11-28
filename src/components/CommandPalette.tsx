"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

// Search from anywhere: ⌘K / Ctrl+K or "/" opens a palette with live suggestions,
// islands and quick actions. Built on <dialog> so focus, Escape and the backdrop
// are handled by the browser. The open animation is opacity + scale only.

interface Suggestion {
  type: "category" | "place" | "business" | "popular";
  label: string;
  detail?: string;
  q?: string;
  island?: string;
  href?: string;
}

const ACTIONS: Suggestion[] = [
  { type: "place", label: "Explore the islands", detail: "Map of all 16 island groups", href: "/islands" },
  { type: "popular", label: "Ask The Bahamas", detail: "Plan a day in plain words", href: "/ask" },
  { type: "popular", label: "List your business", detail: "Free, no website needed", href: "/list-your-business" },
];

export function openCommandPalette() {
  window.dispatchEvent(new Event("bs:palette"));
}

export default function CommandPalette() {
  const router = useRouter();
  const ref = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [items, setItems] = useState<Suggestion[]>([]);
  const [active, setActive] = useState(0);
  const req = useRef(0);

  const open = useCallback(() => {
    const d = ref.current;
    if (!d || d.open) return;
    d.showModal();
    setQ("");
    setActive(0);
    requestAnimationFrame(() => input.current?.focus());
  }, []);
  const close = () => ref.current?.close();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName));
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        open();
      } else if (e.key === "/" && !typing) {
        e.preventDefault();
        open();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("bs:palette", open);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("bs:palette", open);
    };
  }, [open]);

  useEffect(() => {
    if (!ref.current?.open) return;
    const id = ++req.current;
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/suggest?q=${encodeURIComponent(q)}`);
        const data = (await res.json()) as { suggestions: Suggestion[] };
        if (id === req.current) {
          setItems(data.suggestions);
          setActive(0);
        }
      } catch {
        /* suggestions are optional */
      }
    }, 80);
    return () => clearTimeout(t);
  }, [q]);

  const list = q.trim() ? [{ type: "popular", label: `Search for “${q.trim()}”`, q: q.trim() } as Suggestion, ...items] : [...items.slice(0, 5), ...ACTIONS];

  const go = (s: Suggestion) => {
    close();
    if (s.href) router.push(s.href);
    else {
      const p = new URLSearchParams({ q: s.q ?? s.label });
      if (s.island) p.set("island", s.island);
      router.push(`/search?${p}`);
    }
  };

  return (
    <dialog
      ref={ref}
      aria-label="Search Bahamas Search"
      className="palette m-0 mx-auto mt-[12vh] w-[min(680px,calc(100vw-32px))] bg-transparent p-0 text-ink backdrop:bg-[rgb(2_12_21/0.72)]"
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="overflow-hidden bg-paper shadow-[0_30px_80px_-20px_rgb(0_0_0/0.7)] bank-sm">
        <div className="flex items-center gap-3 bg-sand-2 px-5">
          <span className="live-dot text-bank" aria-hidden />
          <label htmlFor="palette-q" className="sr-only">
            Search
          </label>
          <input
            ref={input}
            id="palette-q"
            value={q}
            autoComplete="off"
            placeholder="Search places, services, islands…"
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(list.length - 1, a + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(0, a - 1));
              } else if (e.key === "Enter" && list[active]) {
                e.preventDefault();
                go(list[active]);
              }
            }}
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={list[active] ? `palette-${active}` : undefined}
            className="h-16 min-w-0 flex-1 bg-transparent text-[19px] text-ink placeholder:text-muted focus:outline-none focus-visible:outline-none"
          />
          <kbd className="hidden text-small text-muted sm:block">Esc</kbd>
        </div>
        <ul id="palette-list" role="listbox" className="max-h-[52vh] overflow-auto py-2">
          {list.map((s, i) => (
            <li
              key={`${s.type}-${s.label}-${i}`}
              id={`palette-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseMove={() => setActive(i)}
              onClick={() => go(s)}
              className={`flex cursor-pointer items-baseline justify-between gap-4 px-5 py-3 transition-colors duration-100 ${i === active ? "bg-sand-3" : ""}`}
            >
              <span className="flex min-w-0 items-baseline gap-3">
                <span className={`bank-bullet ${i === active ? "text-bank" : "text-ocean-3"}`} aria-hidden />
                <span className="truncate text-[17px] font-medium">{s.label}</span>
              </span>
              {s.detail && <span className="shrink-0 text-small text-muted">{s.detail}</span>}
            </li>
          ))}
        </ul>
        <p className="bg-sand-2 px-5 py-2.5 text-small text-muted">
          <kbd>↑</kbd> <kbd>↓</kbd> to move · <kbd>Enter</kbd> to open · press <kbd>/</kbd> or <kbd>⌘K</kbd> anywhere
        </p>
      </div>
    </dialog>
  );
}

export function PaletteButton({ className = "" }: { className?: string }) {
  const [mac, setMac] = useState(true);
  useEffect(() => setMac(/Mac|iPhone|iPad/.test(navigator.platform)), []);
  return (
    <button type="button" onClick={openCommandPalette} className={`group inline-flex min-h-[42px] items-center gap-3 bg-sand-2 px-3.5 text-[15px] text-muted transition-colors duration-150 hover:bg-sand-3 hover:text-ink ${className}`}>
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
      Search
      <kbd className="bg-sand-3 px-1.5 py-0.5 text-[12px] text-ink transition-colors group-hover:bg-ocean-3">{mac ? "⌘K" : "Ctrl K"}</kbd>
    </button>
  );
}
