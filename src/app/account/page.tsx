import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { requireRole } from "@/lib/session";
import { signOut } from "@/app/actions";

export const metadata = { title: "Your account", robots: { index: false } };

export default async function Account() {
  const s = await requireRole("member", "/account");
  return (
    <>
      <SiteHeader />
      <main id="main" className="frame pb-24 pt-10">
        <h1 className="text-[clamp(40px,4.6vw,72px)] leading-[0.98]">Your account</h1>
        <p className="mt-4 text-[18px]">Signed in as {s.email} ({s.role}).</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className="btn btn-quiet">Search</Link>
          <form action={signOut}><button className="btn btn-dark">Sign out</button></form>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
