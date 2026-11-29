import Link from "next/link";
import { getSession } from "@/lib/session";
import MobileNav from "./MobileNav";
import { PaletteButton } from "./CommandPalette";

export const NAV = [
  { href: "/businesses", label: "Categories" },
  { href: "/islands", label: "Islands" },
  { href: "/search?q=things+to+do", label: "Things to Do" },
  { href: "/events", label: "Events" },
];

export function Wordmark({ tone = "dark" }: { tone?: "dark" | "light" }) {
  // Lockup: the mark plus the wordmark in Bricolage. Never below 120px wide.
  return (
    <Link href="/" className="flex min-w-[120px] items-center gap-2 text-ink" aria-label="Potcake, home">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={tone === "dark" ? "/brand/potcake-mark-reversed.svg" : "/brand/potcake-mark.svg"} alt="" width={36} height={36} className="h-9 w-9" />
      <span className="font-display text-[24px] font-extrabold leading-none tracking-[-0.04em]">Potcake</span>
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
