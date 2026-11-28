import Link from "next/link";
import { getSession } from "@/lib/session";
import MobileNav from "./MobileNav";
import { PaletteButton } from "./CommandPalette";

export const NAV = [
  { href: "/islands", label: "Explore" },
  { href: "/businesses", label: "Businesses" },
  { href: "/search?q=things+to+do", label: "Things to Do" },
  { href: "/events", label: "Events" },
  { href: "/deals", label: "Deals" },
];

export function Wordmark({ tone = "dark" }: { tone?: "dark" | "light" }) {
  return (
    <Link href="/" className={`flex items-center gap-2.5 text-[19px] font-semibold tracking-[-0.03em] ${tone === "dark" ? "text-ink" : "text-ink"}`} aria-label="Bahamas Search, home">
      <svg viewBox="0 0 28 28" className="h-7 w-7" aria-hidden>
        <rect width="28" height="28" fill="#0a2538" />
        <path d="M12 0h16v16A16 16 0 0 0 12 0Z" fill="#46e0cf" />
      </svg>
      Bahamas Search
    </Link>
  );
}

export default async function SiteHeader({ tone = "light" }: { tone?: "dark" | "light" }) {
  const session = await getSession();
  const dark = tone === "dark";
  const account = session ? { href: session.role === "admin" ? "/admin" : session.role === "owner" ? "/dashboard" : "/account", label: session.role === "admin" ? "Admin" : session.role === "owner" ? "Dashboard" : "Account" } : { href: "/signin", label: "Sign In" };
  return (
    <header className={`${dark ? "bg-ocean text-ink" : "bg-sand text-ink"} relative z-30`}>
      <div className="frame flex h-[72px] items-center justify-between gap-6">
        <Wordmark tone={dark ? "dark" : "light"} />
        <nav aria-label="Main" className="hidden items-center gap-7 text-[16px] font-medium lg:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={`transition-colors ${dark ? "hover:text-bank-2" : "hover:text-bank-ink"}`}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-5 lg:flex">
          <PaletteButton />
          <Link href={account.href} className={`text-[16px] font-medium ${dark ? "hover:text-bank-2" : "hover:text-bank-ink"}`}>
            {account.label}
          </Link>
          <Link href="/list-your-business" className={`btn ${dark ? "btn-primary" : "btn-dark"} min-h-[42px] text-[15px]`}>
            List Your Business
          </Link>
        </div>
        <MobileNav dark={dark} account={account} />
      </div>
    </header>
  );
}
