"use client";

import Link from "next/link";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main id="main" className="frame py-28">
      <h1 className="text-[clamp(40px,5vw,80px)] leading-[0.95]">Something went wrong</h1>
      <p className="mt-6 max-w-xl text-[18px]">We couldn't load this page. It's been logged. Try again, or go back to search.</p>
      <div className="mt-8 flex gap-3">
        <button onClick={reset} className="btn btn-dark">Try again</button>
        <Link href="/" className="btn btn-quiet">Go to search</Link>
      </div>
    </main>
  );
}
