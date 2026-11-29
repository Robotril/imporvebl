import Image from "next/image";
import type { Listing } from "@/lib/types";
import ListingArt from "./ListingArt";
import ExternalImage from "./ExternalImage";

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
  if (l.photo && !/^https?:/.test(l.photo)) {
    const logo = isLogo(l.photo);
    return (
      <div className={`relative overflow-hidden ${logo ? "bg-white" : ""} ${className}`}>
        <Image src={l.photo} alt="" fill sizes={sizes} className={logo ? "object-contain p-[8%]" : "object-cover"} priority={priority} />
      </div>
    );
  }
  if (l.photo) {
    const logo = isLogo(l.photo);
    return (
      <div className={`relative overflow-hidden ${logo ? "bg-white" : "bg-sand-2"} ${className}`}>
        <ExternalImage src={l.photo} logo={logo} eager={priority} fallback={<ListingArt l={l} className="h-full w-full" label={label} />} />
      </div>
    );
  }
  return <ListingArt l={l} className={className} label={label} />;
}
