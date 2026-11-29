import Image from "next/image";
import type { Listing } from "@/lib/types";
import ListingArt from "./ListingArt";

// One picture per listing, in this order of preference:
//   1. a photo we host (public places, owner uploads)          -> next/image
//   2. the business's own share image (link preview)           -> plain <img>, credited
//   3. a generated illustration, clearly labelled              -> ListingArt
// Logos are shown whole on a light card instead of cropped.

const isLogo = (src: string) => /logo|\.svg(\?|$)|brand|favicon/i.test(src);

export default function ListingImage({
  l,
  sizes,
  className = "",
  label = false,
  priority = false,
}: {
  l: Pick<Listing, "id" | "name" | "categoryId" | "photo">;
  sizes: string;
  className?: string;
  label?: boolean;
  priority?: boolean;
}) {
  if (l.photo && !/^https?:/.test(l.photo))
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <Image src={l.photo} alt="" fill sizes={sizes} className="object-cover" priority={priority} />
      </div>
    );
  if (l.photo) {
    const logo = isLogo(l.photo);
    return (
      <div className={`relative overflow-hidden ${logo ? "bg-white" : "bg-sand-2"} ${className}`}>
        {/* External link-preview image chosen by the business for sharing. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={l.photo} alt="" loading={priority ? "eager" : "lazy"} referrerPolicy="no-referrer" className={`h-full w-full ${logo ? "object-contain p-3" : "object-cover"}`} />
      </div>
    );
  }
  return <ListingArt l={l} className={className} label={label} />;
}
