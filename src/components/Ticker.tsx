import Link from "next/link";
import { searchHref } from "@/lib/format";

// "What people are searching for" as a slow ticker. The list is rendered twice
// so a -50% translate loops seamlessly; the second copy is hidden from screen readers.
export default function Ticker({ items }: { items: string[] }) {
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center gap-10 pr-10" aria-hidden={hidden || undefined}>
      {items.map((q) => (
        <li key={q} className="flex items-center gap-10 whitespace-nowrap">
          <Link href={searchHref(q)} tabIndex={hidden ? -1 : undefined} className="text-[clamp(22px,2.4vw,36px)] font-semibold tracking-[-0.03em] transition-colors duration-150 hover:text-ocean-3">
            {q}
          </Link>
          <span className="bank-bullet text-ocean" />
        </li>
      ))}
    </ul>
  );
  return (
    <section aria-label="Searches people are making now" className="ticker-wrap overflow-hidden bg-bank py-7 text-ocean">
      <div className="ticker flex w-max">
        {row(false)}
        {row(true)}
      </div>
    </section>
  );
}
