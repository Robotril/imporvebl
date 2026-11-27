import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import PlanPicker from "@/components/PlanPicker";
import { ListingForm } from "@/components/forms";

export const metadata: Metadata = { title: "List your business, free", description: "Add your business to Bahamas Search for free, with or without a website. Upgrade to Featured or Premium for labelled placements, photos, offers and analytics.", alternates: { canonical: "/list-your-business" } };

export default function ListYourBusiness() {
  return (
    <>
      <SiteHeader tone="dark" />
      <main id="main">
        <section className="bg-ocean pb-24 pt-10 text-sand">
          <div className="frame grid gap-10 lg:grid-cols-12 lg:items-end">
            <h1 className="text-[clamp(48px,6.4vw,110px)] leading-[0.92] lg:col-span-7">Get found on every island</h1>
            <div className="lg:col-span-5">
              <p className="text-lead">Listing is free and takes five minutes. You don't need a website. People searching for what you do, on your island, will find you.</p>
              <a href="#add" className="btn btn-primary mt-8">Add your business</a>
            </div>
          </div>
        </section>

        <section className="frame py-24" id="plans" aria-label="Plans">
          <PlanPicker />
          <div className="mt-20 grid gap-8 bg-sand-2 p-8 md:grid-cols-3 bank-sm">
            <div><h2 className="text-[22px] tracking-[-0.02em]">Paying never buys rank</h2><p className="mt-2 text-[16px]">Organic results are ordered by relevance, distance and what customers say. Paid plans buy labelled placements beside them, never a higher organic position.</p></div>
            <div><h2 className="text-[22px] tracking-[-0.02em]">Paying never buys reviews</h2><p className="mt-2 text-[16px]">Businesses can't pay to add, hide or reorder reviews. Suspicious reviews are held for moderation.</p></div>
            <div><h2 className="text-[22px] tracking-[-0.02em]">Every listing is checked</h2><p className="mt-2 text-[16px]">New listings and changes go through a short review before they appear, so people can trust what they find.</p></div>
          </div>
        </section>

        <section id="add" className="scroll-mt-6 bg-sand-2 py-24" aria-labelledby="add-h">
          <div className="frame grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 id="add-h" className="text-head">Add a free listing</h2>
              <p className="mt-5 text-[18px]">Already listed? Find your business and choose “Is this your business?” to claim it instead.</p>
            </div>
            <div className="bg-paper p-6 md:p-10 lg:col-span-8">
              <ListingForm />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
