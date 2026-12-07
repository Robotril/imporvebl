import Image from "next/image";
import Link from "next/link";
import type { GalleryItem } from "@/lib/data/gallery";

// A plain masonry of the owner's own photos: no lightbox, no carousel.
// Each tile shows its caption and credit; tiles tied to a listing link to it.
export default function IslandGallery({ items, island, title, intro, linkTiles = true }: { items: GalleryItem[]; island: string; title?: string; intro?: string; linkTiles?: boolean }) {
  if (!items.length) return null;
  return (
    <section id="photos" className="scroll-mt-6 py-16" aria-labelledby="photos-h">
      <div className="frame">
        <h2 id="photos-h" className="text-section leading-tight">
          {title ?? `What ${island} looks like`}
        </h2>
        <p className="mt-3 max-w-[60ch] text-[17px] text-muted">{intro ?? `Photos taken around ${island} by Potcake. Tap one tied to a listing to open it.`}</p>
        <ul className="mt-8 columns-2 gap-3 md:columns-3 lg:columns-4 [&>li]:mb-3">
          {items.map((g) => {
            const media = g.video ? (
              <video src={g.video} poster={g.src} muted loop playsInline autoPlay preload="none" aria-label={g.alt} className="block h-auto w-full" width={g.w} height={g.h} />
            ) : (
              <Image src={g.src} alt={g.alt} width={g.w} height={g.h} sizes="(min-width:1024px) 25vw, (min-width:768px) 33vw, 50vw" className="block h-auto w-full" />
            );
            return (
              <li key={g.src} className="break-inside-avoid">
                <figure className="overflow-hidden rounded-xl bg-paper ring-1 ring-sand-3">
                  {linkTiles && g.href ? (
                    <Link href={g.href} className="block transition-opacity hover:opacity-90">
                      {media}
                    </Link>
                  ) : (
                    media
                  )}
                  <figcaption className="px-3 py-2">
                    <span className="block text-[14px] leading-snug">{linkTiles && g.href ? <Link href={g.href} className="hover:text-bank-ink">{g.alt}</Link> : g.alt}</span>
                    <span className="mt-0.5 block text-[12px] text-muted">{g.credit}</span>
                  </figcaption>
                </figure>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
