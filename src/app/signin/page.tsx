import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { SignInForm } from "@/components/forms";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default async function SignIn({ searchParams }: { searchParams: Promise<{ next?: string; need?: string }> }) {
  const sp = await searchParams;
  return (
    <>
      <SiteHeader />
      <main id="main" className="frame grid gap-12 pb-24 pt-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h1 className="text-[clamp(44px,5vw,84px)] leading-[0.95]">Sign in</h1>
          <p className="mt-6 text-[18px]">Members write reviews. Business owners manage their listing and see their numbers. Administrators moderate and watch search quality.</p>
          <p className="mt-4 bg-gold-2 px-4 py-3 text-[16px]">Demonstration sign-in: no password is needed for members and owners. Connect Supabase Auth (or another provider) before launch; see the README.</p>
        </div>
        <div className="bg-paper p-6 md:p-10 lg:col-span-6 lg:col-start-7">
          <SignInForm next={sp.next} need={sp.need} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
