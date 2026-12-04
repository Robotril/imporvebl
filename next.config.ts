import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cloudflare Workers can't run Next's image optimiser, so images are served
  // as-is (they're already resized when added to the repo).
  images: { unoptimized: true },
};

export default nextConfig;

// Lets `next dev` read Cloudflare bindings when developing for Workers.
if (process.env.NODE_ENV === "development") {
  import("@opennextjs/cloudflare").then((m) => m.initOpenNextCloudflareForDev()).catch(() => {});
}
