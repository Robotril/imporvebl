// Google Maps, used only in ways that are free and within Google's terms:
//
//  1. Maps URLs (https://developers.google.com/maps/documentation/urls):
//     links that open Google Maps / the Google Maps app. No key, free at any volume.
//  2. Maps Embed API (https://developers.google.com/maps/documentation/embed):
//     an interactive Google map in an <iframe>. Google lists it as no-charge with
//     unlimited usage; it needs a key (NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY). Restrict
//     that key to the Maps Embed API and to this site's domains. The map keeps
//     Google's logo, attribution and terms links; we never hide or cover them.
//
// The Maps JavaScript API and Static API are deliberately not used: they bill per
// load beyond their free tier.

export const EMBED_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY || "";

const enc = encodeURIComponent;
const ll = (lat: number, lng: number) => `${lat.toFixed(6)},${lng.toFixed(6)}`;

/** Open a place in Google Maps. With a name, Google can show its own place card. */
export function mapsSearchUrl(opts: { lat: number; lng: number; name?: string }) {
  const query = opts.name ? `${opts.name} ${ll(opts.lat, opts.lng)}` : ll(opts.lat, opts.lng);
  return `https://www.google.com/maps/search/?api=1&query=${enc(query)}`;
}

/** Directions in Google Maps. Without an origin Google uses the visitor's location. */
export function mapsDirectionsUrl(opts: { lat: number; lng: number; origin?: { lat: number; lng: number }; mode?: "driving" | "walking" | "transit" | "bicycling" }) {
  let u = `https://www.google.com/maps/dir/?api=1&destination=${enc(ll(opts.lat, opts.lng))}`;
  if (opts.origin) u += `&origin=${enc(ll(opts.origin.lat, opts.origin.lng))}`;
  if (opts.mode) u += `&travelmode=${opts.mode}`;
  return u;
}

export type EmbedMode =
  | { mode: "place"; q: string; zoom?: number; maptype?: "roadmap" | "satellite" }
  | { mode: "view"; lat: number; lng: number; zoom: number; maptype?: "roadmap" | "satellite" };

/** Maps Embed API URL, or null when no key is configured. */
export function embedUrl(e: EmbedMode): string | null {
  if (!EMBED_KEY) return null;
  const base = `https://www.google.com/maps/embed/v1/${e.mode}?key=${enc(EMBED_KEY)}&language=en&region=BS`;
  if (e.mode === "place") return `${base}&q=${enc(e.q)}${e.zoom ? `&zoom=${e.zoom}` : ""}${e.maptype ? `&maptype=${e.maptype}` : ""}`;
  return `${base}&center=${enc(ll(e.lat, e.lng))}&zoom=${e.zoom}${e.maptype ? `&maptype=${e.maptype}` : ""}`;
}

/** Lynden Pindling International Airport, the arrival point for most visitors. */
export const LPIA = { lat: 25.039, lng: -77.466 };
