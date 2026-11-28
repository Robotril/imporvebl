import type { Metadata, Viewport } from "next";
import "./globals.css";
import Reveal from "@/components/Reveal";
import CommandPalette from "@/components/CommandPalette";
import { siteUrl } from "@/lib/format";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: "Bahamas Search: everything in The Bahamas, in one search", template: "%s · Bahamas Search" },
  description: "Search restaurants, hotels, beaches, tours, plumbers, mechanics, doctors and public services across all sixteen island groups of The Bahamas.",
  openGraph: { type: "website", siteName: "Bahamas Search", locale: "en_BS" },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = { themeColor: "#020c15", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-paper focus:px-4 focus:py-2">
          Skip to content
        </a>
        {children}
        <Reveal />
        <CommandPalette />
      </body>
    </html>
  );
}
