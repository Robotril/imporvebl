import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import SearchBox from "@/components/SearchBox";

export default function NotFound() {
  return (
    <>
      <SiteHeader tone="dark" />
      <main id="main" className="bg-ocean pb-28 pt-16 text-sand">
        <div className="frame max-w-4xl">
          <h1 className="text-[clamp(44px,6vw,96px)] leading-[0.95]">That page isn't here</h1>
          <p className="mt-6 text-lead">It may have moved, or a listing may have closed. Search for what you were after instead.</p>
          <div className="mt-10"><SearchBox /></div>
          <Link href="/" className="link mt-8 inline-block text-[17px]">Back to the homepage</Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
