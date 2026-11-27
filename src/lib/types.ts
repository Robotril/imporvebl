// Core domain types for Bahamas Search.
// These mirror the PostgreSQL schema in supabase/schema.sql so the in-memory
// repository can be swapped for a database without touching the UI.

export type Audience = "visitor" | "local";

export type ListingTier = "free" | "featured" | "premium";

/**
 * How much we trust a record.
 * - verified: confirmed by the owner or staff against a source document
 * - public: a public place or service described from official public information (no contact details invented)
 * - community: submitted by the community and moderated, not yet verified
 * - sample: demonstration data. NOT a real business. Never shown without a label.
 */
export type Verification = "verified" | "public" | "community" | "sample";

export type EntityKind = "business" | "place" | "service"; // place = beach, park, landmark; service = public/government

export interface DayHours {
  open: string; // "07:00"
  close: string; // "22:00", may be past midnight e.g. "02:00"
}

/** Keys are 0 (Sunday) … 6 (Saturday). A missing key means closed that day. */
export type WeeklyHours = Partial<Record<0 | 1 | 2 | 3 | 4 | 5 | 6, DayHours>>;

export interface Location {
  id: string;
  label?: string; // "Bay Street branch"
  islandId: string;
  settlement: string;
  address?: string;
  lat: number;
  lng: number;
}

export interface Listing {
  id: string;
  slug: string;
  kind: EntityKind;
  name: string;
  altNames?: string[];
  categoryId: string;
  subcategories?: string[];
  description: string;
  longDescription?: string;
  services?: string[];
  tags?: string[]; // family-friendly, local-food, late-night, waterfront, free, budget …
  amenities?: string[];
  locations: Location[]; // first is primary; empty-address entries allowed for mobile businesses
  servesIslands?: string[]; // businesses without a storefront can serve a whole island
  mobile?: boolean; // operates without a physical storefront
  phone?: string;
  email?: string;
  website?: string;
  social?: { instagram?: string; facebook?: string };
  photo?: string; // path under /public
  photoCredit?: string;
  hours?: WeeklyHours;
  hoursVerified?: boolean; // only then do we compute "open now"
  priceLevel?: 1 | 2 | 3 | 4;
  verification: Verification;
  rating?: number;
  reviewCount?: number;
  tier: ListingTier;
  offer?: string;
  updatedAt: string; // ISO date
  source?: string; // where the information came from
}

export interface Category {
  id: string;
  name: string;
  plural: string;
  group: CategoryGroup;
  /** Words and phrases people use for this. Used for exact, fuzzy and intent matching. */
  synonyms: string[];
  /** Natural-language intents ("somewhere to eat") that map to this category. */
  intents?: string[];
  /** Categories to fall back on when this one has no results in a place. */
  related: string[];
  audience: { visitor: number; local: number }; // 0..1 ranking preference
}

export type CategoryGroup =
  | "food"
  | "stay"
  | "outdoors"
  | "activities"
  | "transport"
  | "shopping"
  | "health"
  | "home"
  | "auto"
  | "professional"
  | "government"
  | "education"
  | "community";

export interface IslandGroup {
  id: string;
  name: string;
  short: string;
  aliases: string[];
  settlements: { name: string; aliases?: string[]; lat: number; lng: number }[];
  lat: number;
  lng: number;
  intro: string;
  character: string; // one line
  gettingThere: string;
  gettingAround: string;
  airports: string[];
  photo?: string;
  photoCredit?: string;
  neighbours: string[]; // closest island groups, used for "nearby" fallback
  /** Outline polygons in [lng, lat] for the schematic map. Approximate. */
  shape: [number, number][][];
}

export interface Guide {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string[]; // paragraphs
  islandIds: string[];
  categoryIds: string[];
  tags: string[];
  audience: Audience | "both";
  updatedAt: string;
}

export interface EventItem {
  id: string;
  slug: string;
  name: string;
  when: string; // human description, e.g. "Boxing Day (26 Dec) and New Year's Day"
  month: number; // 1-12, for ordering
  islandId: string;
  settlement: string;
  description: string;
  tags: string[];
  verification: Verification;
  note?: string;
}

export interface Review {
  id: string;
  listingId: string;
  author: string;
  rating: number;
  title?: string;
  body: string;
  visitedOn?: string;
  verifiedVisit: boolean;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

export interface Report {
  id: string;
  listingId: string;
  reason: "closed" | "contact" | "hours" | "location" | "duplicate" | "other";
  details?: string;
  status: "open" | "resolved" | "dismissed";
  createdAt: string;
}

export interface Submission {
  id: string;
  type: "new" | "claim" | "edit";
  listingId?: string;
  payload: Partial<Listing> & { contactName: string; contactEmail: string; islandId: string; settlement: string };
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  note?: string;
}
