import type { Listing, ListingTier, WeeklyHours } from "../types";
import { slugify } from "./places";

// ─────────────────────────────────────────────────────────────────────────────
// SAMPLE DATA — NOT REAL BUSINESSES.
// These records exist so the product can be demonstrated at realistic density.
// Names are invented. Phone numbers use 242-555-01xx, the range reserved for
// fiction in the North American Numbering Plan. Websites use example.com.
// Every sample record is labelled "Sample listing" in the interface and is
// excluded from structured data (schema.org) output. Delete this file, or set
// INCLUDE_SAMPLE_DATA=false, before launch.
// ─────────────────────────────────────────────────────────────────────────────

const D = (open: string, close: string) => ({ open, close });
const everyDay = (open: string, close: string): WeeklyHours => ({ 0: D(open, close), 1: D(open, close), 2: D(open, close), 3: D(open, close), 4: D(open, close), 5: D(open, close), 6: D(open, close) });
const weekdays = (open: string, close: string, sat?: [string, string]): WeeklyHours => ({ 1: D(open, close), 2: D(open, close), 3: D(open, close), 4: D(open, close), 5: D(open, close), ...(sat ? { 6: D(sat[0], sat[1]) } : {}) });

let n = 0;
type S = {
  name: string;
  cat: string;
  sub?: string[];
  island: string;
  settlement: string;
  lat: number;
  lng: number;
  address?: string;
  desc: string;
  services?: string[];
  tags?: string[];
  amenities?: string[];
  price?: 1 | 2 | 3 | 4;
  rating?: number;
  reviews?: number;
  hours?: WeeklyHours;
  tier?: ListingTier;
  offer?: string;
  mobile?: boolean;
  serves?: string[];
  photo?: string;
  web?: boolean;
  alt?: string[];
};

function s(x: S): Listing {
  n += 1;
  const id = `sample-${String(n).padStart(3, "0")}`;
  const slug = slugify(x.name);
  return {
    id,
    slug,
    kind: "business",
    name: x.name,
    altNames: x.alt,
    categoryId: x.cat,
    subcategories: x.sub,
    description: x.desc,
    services: x.services,
    tags: x.tags,
    amenities: x.amenities,
    locations: [{ id: `${id}-1`, islandId: x.island, settlement: x.settlement, address: x.address, lat: x.lat, lng: x.lng }],
    servesIslands: x.serves,
    mobile: x.mobile,
    phone: `242-555-01${String(n % 100).padStart(2, "0")}`,
    website: x.web === false ? undefined : `https://example.com/${slug}`,
    photo: x.photo,
    hours: x.hours,
    hoursVerified: Boolean(x.hours),
    priceLevel: x.price,
    verification: "sample",
    rating: x.rating,
    reviewCount: x.reviews,
    tier: x.tier ?? "free",
    offer: x.offer,
    updatedAt: "2026-11-01",
    source: "Sample data for demonstration",
  };
}

const NAS = "nassau-paradise-island";
const GB = "grand-bahama";
const ABA = "abaco";
const ELE = "eleuthera-harbour-island";
const EXU = "exuma";
const AND = "andros";
const BIM = "bimini";
const LI = "long-island";
const CAT = "cat-island";
const SS = "san-salvador";

export const sampleListings: Listing[] = [
  // ── Nassau: food ──
  s({ name: "Seagrape Conch Kitchen", cat: "bahamian-food", sub: ["restaurants", "seafood"], island: NAS, settlement: "Arawak Cay", lat: 25.0792, lng: -77.3605, desc: "Conch salad cut to order, cracked conch and Friday-night rake 'n' scrape at the Fish Fry.", services: ["Conch salad", "Cracked conch", "Fried snapper", "Takeout"], tags: ["local-food", "conch", "late-night", "budget", "live-music"], price: 1, rating: 4.6, reviews: 212, hours: { 0: D("11:00", "23:00"), 2: D("11:00", "23:00"), 3: D("11:00", "23:00"), 4: D("11:00", "23:00"), 5: D("11:00", "01:00"), 6: D("11:00", "01:00") }, tier: "featured", offer: "Second conch salad half price, Tuesdays" }),
  s({ name: "Hibiscus House Bahamian Table", cat: "bahamian-food", sub: ["restaurants"], island: NAS, settlement: "Downtown Nassau", lat: 25.0765, lng: -77.3455, address: "Sample address, off Bay Street", desc: "A sit-down Bahamian dining room serving stew fish, peas 'n' rice and guava duff in a restored house.", services: ["Breakfast", "Lunch", "Dinner", "Reservations"], tags: ["local-food", "family-friendly", "walkable", "near-cruise-port"], amenities: ["Air conditioning", "Wheelchair access"], price: 2, rating: 4.4, reviews: 158, hours: everyDay("08:00", "21:30") }),
  s({ name: "Bay Front Grill", cat: "restaurants", sub: ["seafood", "bars"], island: NAS, settlement: "Downtown Nassau", lat: 25.0782, lng: -77.3422, desc: "Grilled grouper and lobster tail on a harbour deck facing Paradise Island.", tags: ["waterfront", "romantic", "seafood", "views"], amenities: ["Outdoor seating", "Full bar"], price: 3, rating: 4.2, reviews: 341, hours: everyDay("12:00", "22:30") }),
  s({ name: "Cable Beach Sunset Café", cat: "cafes", sub: ["restaurants"], island: NAS, settlement: "Cable Beach", lat: 25.0738, lng: -77.402, desc: "Breakfast, smoothies and coffee across the road from the beach.", tags: ["breakfast", "family-friendly", "budget", "wifi"], price: 1, rating: 4.3, reviews: 96, hours: everyDay("06:30", "15:00") }),
  s({ name: "Night Owl Patty & Wings", cat: "food-trucks", sub: ["restaurants"], island: NAS, settlement: "Carmichael", lat: 25.018, lng: -77.381, desc: "Late-night wings, patties and fries from a truck that parks off Carmichael Road.", tags: ["late-night", "budget", "takeout"], price: 1, rating: 4.1, reviews: 64, hours: { 4: D("18:00", "03:00"), 5: D("18:00", "03:00"), 6: D("18:00", "03:00") }, mobile: true, web: false }),
  s({ name: "Old Fort Bakery", cat: "cafes", island: NAS, settlement: "Eastern Road", lat: 25.064, lng: -77.292, desc: "Coconut tarts, johnny cake and Bahamian bread, baked before dawn.", tags: ["local-food", "breakfast", "budget"], price: 1, rating: 4.7, reviews: 120, hours: weekdays("06:00", "14:00", ["06:00", "12:00"]) }),
  s({ name: "Long Wharf Rum Bar", cat: "bars", island: NAS, settlement: "Downtown Nassau", lat: 25.0773, lng: -77.3502, desc: "A beach bar on Junkanoo Beach pouring rum punch and Kalik, with DJs at weekends.", tags: ["late-night", "nightlife", "live-music", "near-cruise-port", "beach"], price: 2, rating: 4.0, reviews: 188, hours: everyDay("11:00", "00:00") }),
  s({ name: "Paradise Harbour Sushi", cat: "seafood", sub: ["restaurants"], island: NAS, settlement: "Paradise Island", lat: 25.0835, lng: -77.3175, desc: "Sushi and raw bar using Bahamian snapper, grouper and lobster in season.", tags: ["romantic", "seafood"], price: 4, rating: 4.5, reviews: 77, hours: everyDay("17:00", "23:00"), tier: "premium", offer: "Complimentary dessert with dinner booked online" }),

  // ── Nassau: stay ──
  s({ name: "Cable Beach Courtyard Inn", cat: "hotels", island: NAS, settlement: "Cable Beach", lat: 25.0742, lng: -77.41, desc: "A 40-room inn two minutes' walk from Cable Beach, with a pool and free airport shuttle.", tags: ["near-beach", "budget", "airport-shuttle"], amenities: ["Pool", "Free Wi-Fi", "Airport shuttle", "Parking"], price: 2, rating: 4.1, reviews: 402, tier: "featured", offer: "Fourth night free, May to October" }),
  s({ name: "Harbourview Boutique Hotel", cat: "hotels", island: NAS, settlement: "Downtown Nassau", lat: 25.0758, lng: -77.339, desc: "Eighteen rooms in a colonial building above the harbour, walking distance to Bay Street.", tags: ["walkable", "romantic", "historic"], amenities: ["Rooftop terrace", "Free Wi-Fi"], price: 3, rating: 4.6, reviews: 231 }),
  s({ name: "West Bay Family Guest House", cat: "guest-houses", island: NAS, settlement: "Love Beach", lat: 25.0628, lng: -77.484, desc: "Simple rooms and a shared kitchen run by a local family near Love Beach.", tags: ["budget", "family-friendly", "quiet"], price: 1, rating: 4.5, reviews: 58, web: false }),

  // ── Nassau: getting around ──
  s({ name: "Island Link Airport Shuttle", cat: "transportation", island: NAS, settlement: "Windsor Field", lat: 25.04, lng: -77.465, desc: "Shared and private transfers between LPIA, Cable Beach, downtown and Paradise Island, booked ahead.", services: ["Airport transfers", "Private driver", "Group shuttle"], tags: ["airport", "airport-shuttle", "family-friendly"], price: 2, rating: 4.4, reviews: 517, hours: everyDay("05:00", "23:59"), tier: "featured", offer: "Return transfer booked with arrival saves 10%", mobile: true }),
  s({ name: "Nassau Licensed Taxi Co-op (sample)", cat: "transportation", island: NAS, settlement: "Downtown Nassau", lat: 25.0775, lng: -77.343, desc: "Licensed taxis and island tours by the hour from the downtown stand.", services: ["Taxi", "Hourly island tour"], tags: ["taxi", "tours"], price: 2, rating: 4.0, reviews: 140, mobile: true, web: false }),
  s({ name: "Left Side Car & Scooter Rental", cat: "car-rentals", island: NAS, settlement: "Cable Beach", lat: 25.073, lng: -77.398, desc: "Compact cars, jeeps and scooters with hotel delivery. Remember: drive on the left.", services: ["Car rental", "Scooter rental", "Hotel delivery"], tags: ["airport-delivery"], price: 2, rating: 4.2, reviews: 88, hours: everyDay("07:00", "19:00") }),
  s({ name: "Potter's Cay Island Freight & Ferry Desk", cat: "ferries", sub: ["delivery"], island: NAS, settlement: "Downtown Nassau", lat: 25.0768, lng: -77.3205, desc: "Booking desk for mail-boat passage and freight to the Family Islands. Sailing days vary by island.", services: ["Mail boat tickets", "Freight", "Vehicle shipping"], tags: ["mail-boat", "budget"], price: 1, rating: 3.9, reviews: 41, hours: weekdays("08:00", "16:00") }),

  // ── Nassau: activities ──
  s({ name: "Rose Island Day Sail", cat: "tours", sub: ["boat-rentals", "diving"], island: NAS, settlement: "Paradise Island", lat: 25.0845, lng: -77.312, desc: "A half-day catamaran sail to Rose Island with snorkelling and lunch on the beach.", services: ["Half-day sail", "Snorkel gear", "Lunch"], tags: ["family-friendly", "half-day", "snorkeling", "boat"], price: 3, rating: 4.7, reviews: 634, tier: "premium", offer: "Children under 12 sail free on weekdays" }),
  s({ name: "Nassau Harbour Jet Ski & Paddle", cat: "water-sports", island: NAS, settlement: "Cable Beach", lat: 25.075, lng: -77.407, desc: "Jet skis, paddleboards and kayaks by the hour, with guided jet-ski tours to Rose Island.", tags: ["half-day", "adventure", "beach"], price: 2, rating: 4.1, reviews: 203, hours: everyDay("09:00", "17:00") }),
  s({ name: "Tongue of the Ocean Divers", cat: "diving", island: NAS, settlement: "Love Beach", lat: 25.064, lng: -77.49, desc: "Wall, wreck and shark dives off New Providence's south-west coast, plus PADI courses.", services: ["Two-tank dive", "Shark dive", "PADI Open Water"], tags: ["adventure", "certification"], price: 3, rating: 4.8, reviews: 289 }),
  s({ name: "Over-the-Hill Heritage Walk", cat: "tours", sub: ["parks"], island: NAS, settlement: "Downtown Nassau", lat: 25.071, lng: -77.343, desc: "A two-hour guided walk through Nassau's historic neighbourhoods, churches and Junkanoo shacks.", tags: ["culture", "history", "walkable", "a-few-hours", "budget"], price: 1, rating: 4.9, reviews: 112, web: false }),
  s({ name: "Coral Harbour Bonefish Guide", cat: "fishing", island: NAS, settlement: "Adelaide", lat: 24.99, lng: -77.49, desc: "Half- and full-day bonefishing on the south-side flats with a local guide.", tags: ["half-day", "boat"], price: 3, rating: 4.6, reviews: 37, web: false }),

  // ── Nassau: residents ──
  s({ name: "Tidewater Plumbing & Pumps", cat: "plumbers", island: NAS, settlement: "Carmichael", lat: 25.015, lng: -77.385, desc: "Leaks, water heaters, cistern pumps and septic. Emergency call-outs across New Providence.", services: ["Leak repair", "Water heaters", "Cistern & pumps", "Septic", "24-hour emergency"], tags: ["emergency", "licensed"], price: 2, rating: 4.5, reviews: 74, hours: weekdays("07:30", "17:30", ["08:00", "13:00"]), mobile: true, serves: [NAS], tier: "featured", offer: "No call-out fee in December" }),
  s({ name: "Fox Hill Pipe & Drain", cat: "plumbers", island: NAS, settlement: "Fox Hill", lat: 25.05, lng: -77.29, desc: "A two-person plumbing crew for kitchens, bathrooms and blocked drains in the east.", services: ["Drain cleaning", "Bathroom fit-out", "Repairs"], tags: ["licensed"], price: 1, rating: 4.3, reviews: 29, mobile: true, web: false }),
  s({ name: "Bright Wire Electrical Services", cat: "electricians", sub: ["home-services"], island: NAS, settlement: "Carmichael", lat: 25.017, lng: -77.377, desc: "Rewiring, panels, generators and solar for homes and shops.", services: ["Rewiring", "Generator installation", "Solar & inverters", "Inspections"], tags: ["licensed", "hurricane-prep"], price: 2, rating: 4.4, reviews: 51, mobile: true }),
  s({ name: "Coolbreeze A/C & Appliance", cat: "home-services", island: NAS, settlement: "Eastern Road", lat: 25.063, lng: -77.3, desc: "Split-unit installation, A/C servicing and appliance repair.", services: ["A/C repair", "A/C installation", "Appliance repair"], price: 2, rating: 4.2, reviews: 66, mobile: true }),
  s({ name: "Island Build Contractors", cat: "construction", island: NAS, settlement: "Carmichael", lat: 25.012, lng: -77.39, desc: "Residential builds, hurricane-rated roofs and renovations from foundation to finish.", services: ["New builds", "Renovations", "Roofing", "Masonry"], tags: ["licensed", "hurricane-prep"], price: 3, rating: 4.3, reviews: 22 }),
  s({ name: "Bay Hardware & Lumber", cat: "hardware", island: NAS, settlement: "Downtown Nassau", lat: 25.068, lng: -77.33, desc: "Lumber, plumbing and electrical supplies, paint and hurricane shutters.", tags: ["hurricane-prep"], price: 2, rating: 4.1, reviews: 95, hours: weekdays("07:00", "18:00", ["07:00", "16:00"]) }),
  s({ name: "Windsor Auto Repair", cat: "auto-repair", island: NAS, settlement: "Carmichael", lat: 25.02, lng: -77.375, desc: "General servicing, diagnostics, brakes and tyres for Japanese and American vehicles.", services: ["Diagnostics", "Brakes", "Tyres", "Oil change", "Towing"], price: 2, rating: 4.3, reviews: 83, hours: weekdays("08:00", "17:00", ["08:00", "13:00"]) }),
  s({ name: "Harbour Motors (sample dealer)", cat: "car-dealers", island: NAS, settlement: "Eastern Road", lat: 25.06, lng: -77.3, desc: "New and certified used cars and pick-ups, with financing through local banks.", tags: ["financing"], price: 3, rating: 3.9, reviews: 40 }),
  s({ name: "Seaview Family Clinic", cat: "healthcare", island: NAS, settlement: "Cable Beach", lat: 25.072, lng: -77.395, desc: "Walk-in family practice with a doctor and nurse on duty; visitors welcome.", services: ["Walk-in", "Family medicine", "Travel medicine", "Lab tests"], tags: ["walk-in", "visitors-welcome"], price: 2, rating: 4.4, reviews: 61, hours: weekdays("08:00", "20:00", ["09:00", "14:00"]) }),
  s({ name: "East Street Dental", cat: "healthcare", island: NAS, settlement: "Downtown Nassau", lat: 25.07, lng: -77.34, desc: "General and emergency dentistry.", services: ["Cleaning", "Fillings", "Emergency dental"], price: 2, rating: 4.6, reviews: 34 }),
  s({ name: "Carmichael Pharmacy", cat: "pharmacies", island: NAS, settlement: "Carmichael", lat: 25.016, lng: -77.382, desc: "Prescriptions, over-the-counter medicine and baby supplies.", price: 1, rating: 4.2, reviews: 27, hours: { 0: D("10:00", "16:00"), ...weekdays("08:00", "21:00", ["08:00", "21:00"]) } }),
  s({ name: "Pinewood Food Store", cat: "grocery", island: NAS, settlement: "Carmichael", lat: 25.019, lng: -77.379, desc: "A neighbourhood food store with produce, a meat counter and local fish.", tags: ["local"], price: 1, rating: 4.0, reviews: 49, hours: everyDay("07:00", "21:00") }),
  s({ name: "Ferguson & Rolle Chambers (sample)", cat: "lawyers", island: NAS, settlement: "Downtown Nassau", lat: 25.076, lng: -77.343, desc: "Conveyancing, wills, company formation and immigration matters.", services: ["Conveyancing", "Wills & probate", "Company formation", "Immigration"], price: 3, rating: 4.5, reviews: 19 }),
  s({ name: "Palm Tree Prep Academy", cat: "schools", island: NAS, settlement: "Carmichael", lat: 25.01, lng: -77.38, desc: "A private pre-school and primary school with after-school care.", services: ["Pre-school", "Primary", "After-school care"], price: 2, rating: 4.4, reviews: 23 }),
  s({ name: "QuickRun Courier & Delivery", cat: "delivery", island: NAS, settlement: "Downtown Nassau", lat: 25.07, lng: -77.345, desc: "Same-day parcel, document and grocery delivery across New Providence.", services: ["Same-day delivery", "Grocery runs", "Documents"], tags: ["same-day"], price: 1, rating: 4.1, reviews: 57, mobile: true, serves: [NAS] }),
  s({ name: "Nassau Print & Sign", cat: "professional", island: NAS, settlement: "Downtown Nassau", lat: 25.072, lng: -77.348, desc: "Printing, banners and vehicle lettering with next-day turnaround.", price: 2, rating: 4.2, reviews: 31 }),

  // ── Grand Bahama ──
  s({ name: "Lucaya Fish & Grill", cat: "seafood", sub: ["bahamian-food", "restaurants"], island: GB, settlement: "Lucaya", lat: 26.5105, lng: -78.646, desc: "Cracked conch and whole fried snapper beside the Port Lucaya marina.", tags: ["local-food", "conch", "waterfront", "family-friendly"], price: 2, rating: 4.3, reviews: 176, hours: everyDay("11:00", "22:00"), tier: "featured", offer: "Kids eat free Sundays" }),
  s({ name: "Freeport Ironworks Electrical", cat: "electricians", island: GB, settlement: "Freeport", lat: 26.53, lng: -78.69, desc: "Commercial and residential electrical work, generators and storm repairs.", services: ["Generators", "Panels", "Storm repairs"], tags: ["licensed", "hurricane-prep"], price: 2, rating: 4.2, reviews: 38, mobile: true, serves: [GB] }),
  s({ name: "Grand Bahama Plumbing Co.", cat: "plumbers", island: GB, settlement: "Freeport", lat: 26.535, lng: -78.7, desc: "Plumbing repairs, new installations and water filtration.", services: ["Repairs", "Water filtration", "Installations"], price: 2, rating: 4.0, reviews: 25, mobile: true }),
  s({ name: "Taino Beach Cottages", cat: "rentals", sub: ["hotels"], island: GB, settlement: "Lucaya", lat: 26.504, lng: -78.636, desc: "Six self-catering cottages a short walk from Taino Beach.", tags: ["near-beach", "family-friendly", "kitchen"], amenities: ["Kitchen", "Free Wi-Fi", "Parking"], price: 2, rating: 4.5, reviews: 89 }),
  s({ name: "East End Eco Kayak", cat: "tours", sub: ["water-sports", "parks"], island: GB, settlement: "High Rock", lat: 26.62, lng: -78.32, desc: "Guided kayak trips through the mangroves of Lucayan National Park, with lunch at Gold Rock Beach.", tags: ["nature", "family-friendly", "half-day"], price: 2, rating: 4.8, reviews: 140 }),
  s({ name: "Freeport Auto Clinic", cat: "auto-repair", island: GB, settlement: "Freeport", lat: 26.53, lng: -78.705, desc: "Servicing, diagnostics and body work.", price: 2, rating: 4.1, reviews: 33, hours: weekdays("08:00", "17:00") }),
  s({ name: "Westend Food Market", cat: "grocery", island: GB, settlement: "Eight Mile Rock", lat: 26.54, lng: -78.8, desc: "Groceries, fresh produce and a deli counter on the west side.", price: 1, rating: 4.0, reviews: 18, hours: everyDay("07:00", "20:00") }),

  // ── Abaco ──
  s({ name: "Sea of Abaco Boat Rentals", cat: "boat-rentals", island: ABA, settlement: "Marsh Harbour", lat: 26.543, lng: -77.06, desc: "Center-console boats by the day or week, with charts and a briefing for the Sea of Abaco.", services: ["Daily rental", "Weekly rental", "Captain on request"], tags: ["boat", "self-drive"], price: 3, rating: 4.6, reviews: 122, tier: "premium", offer: "Seventh day free on weekly rentals" }),
  s({ name: "Hope Town Harbour Café", cat: "cafes", sub: ["restaurants"], island: ABA, settlement: "Hope Town", lat: 26.536, lng: -76.957, desc: "Coffee, breakfast sandwiches and key-lime pie by the ferry dock.", tags: ["breakfast", "waterfront"], price: 2, rating: 4.5, reviews: 64 }),
  s({ name: "Marsh Harbour Marine & Outboard", cat: "marinas", sub: ["auto-repair"], island: ABA, settlement: "Marsh Harbour", lat: 26.545, lng: -77.065, desc: "Outboard servicing, parts and haul-outs.", services: ["Outboard repair", "Parts", "Haul-out"], price: 2, rating: 4.3, reviews: 45 }),
  s({ name: "Abaco Rebuild Construction", cat: "construction", sub: ["home-services"], island: ABA, settlement: "Marsh Harbour", lat: 26.54, lng: -77.07, desc: "Hurricane-rated rebuilds, roofing and repairs across Abaco.", tags: ["hurricane-prep", "licensed"], price: 3, rating: 4.2, reviews: 27, serves: [ABA] }),
  s({ name: "Green Turtle Golf Cart Rentals", cat: "car-rentals", island: ABA, settlement: "Green Turtle Cay", lat: 26.76, lng: -77.33, desc: "Golf carts delivered to the ferry dock.", price: 2, rating: 4.4, reviews: 51 }),

  // ── Eleuthera & Harbour Island ──
  s({ name: "Briland Pink Sand Bites", cat: "bahamian-food", sub: ["restaurants", "fish-fry"], island: ELE, settlement: "Harbour Island", lat: 25.502, lng: -76.632, desc: "Conch fritters, lobster in season and cold drinks on the walk to Pink Sands.", tags: ["local-food", "conch", "budget", "near-beach"], price: 1, rating: 4.5, reviews: 98, hours: everyDay("10:00", "20:00"), tier: "featured", offer: "Free fritters with any lunch plate before noon" }),
  s({ name: "Dunmore Town Golf Carts", cat: "car-rentals", island: ELE, settlement: "Harbour Island", lat: 25.499, lng: -76.637, desc: "Four- and six-seat golf carts waiting at the government dock.", tags: ["family-friendly"], price: 2, rating: 4.2, reviews: 77 }),
  s({ name: "Three Island Water Taxi", cat: "transportation", sub: ["ferries"], island: ELE, settlement: "North Eleuthera", lat: 25.47, lng: -76.68, desc: "Water taxis between North Eleuthera airport dock and Harbour Island, meeting most flights.", tags: ["airport", "boat"], price: 1, rating: 4.3, reviews: 210, mobile: true, web: false }),
  s({ name: "Governor's Harbour Guest Cottages", cat: "rentals", island: ELE, settlement: "Governor's Harbour", lat: 25.196, lng: -76.244, desc: "Hillside cottages with harbour views in the island's old capital.", tags: ["quiet", "views", "romantic"], price: 2, rating: 4.7, reviews: 44 }),
  s({ name: "Pineapple Ridge Farm Supply", cat: "farm-supply", sub: ["hardware"], island: ELE, settlement: "Gregory Town", lat: 25.39, lng: -76.555, desc: "Seed, feed, fertilizer and irrigation supplies for Eleuthera's farms and gardens.", services: ["Seed", "Feed", "Irrigation", "Tools"], price: 1, rating: 4.4, reviews: 16 }),
  s({ name: "Rock Sound Mechanic & Tyre", cat: "auto-repair", island: ELE, settlement: "Rock Sound", lat: 24.866, lng: -76.158, desc: "Repairs, tyres and roadside help in South Eleuthera.", services: ["Repairs", "Tyres", "Roadside assistance"], price: 1, rating: 4.3, reviews: 21, web: false }),
  s({ name: "Island Fresh Food Store, Rock Sound", cat: "grocery", island: ELE, settlement: "Rock Sound", lat: 24.864, lng: -76.161, desc: "Groceries, produce delivered by the weekly boat, and local bread.", price: 2, rating: 4.0, reviews: 30, hours: weekdays("08:00", "19:00", ["08:00", "19:00"]) }),

  // ── Exuma ──
  s({ name: "Exuma Cays Pig & Grotto Tours", cat: "tours", sub: ["boat-rentals", "diving"], island: EXU, settlement: "George Town", lat: 23.512, lng: -75.782, desc: "A full-day boat tour to Big Major Cay's swimming pigs, Thunderball Grotto and the sandbars.", services: ["Full-day tour", "Private charter", "Lunch"], tags: ["iconic", "family-friendly", "boat", "snorkeling"], price: 4, rating: 4.8, reviews: 702, tier: "premium", offer: "Book two adults, one child joins free" }),
  s({ name: "Stocking Island Water Taxi", cat: "transportation", sub: ["ferries", "boat-rentals"], island: EXU, settlement: "George Town", lat: 23.515, lng: -75.785, desc: "Scheduled water taxis across Elizabeth Harbour to Stocking Island's beaches.", tags: ["boat", "budget"], price: 1, rating: 4.4, reviews: 153 }),
  s({ name: "Moss Town Car Rental", cat: "car-rentals", island: EXU, settlement: "Moss Town", lat: 23.56, lng: -75.875, desc: "Cars waiting at Exuma International; return with a full tank.", tags: ["airport-delivery"], price: 2, rating: 4.1, reviews: 85 }),
  s({ name: "George Town Conch Shack", cat: "bahamian-food", sub: ["fish-fry", "restaurants"], island: EXU, settlement: "George Town", lat: 23.509, lng: -75.778, desc: "Conch salad, fried fish and Friday fish-fry nights by the harbour.", tags: ["local-food", "conch", "budget", "live-music"], price: 1, rating: 4.6, reviews: 132, hours: { 2: D("11:00", "21:00"), 3: D("11:00", "21:00"), 4: D("11:00", "21:00"), 5: D("11:00", "00:00"), 6: D("11:00", "00:00") } }),
  s({ name: "Emerald Bay Bonefish Lodge", cat: "fishing", sub: ["hotels"], island: EXU, settlement: "Rolleville", lat: 23.68, lng: -75.98, desc: "Guided bonefishing packages with rooms, meals and boats.", tags: ["fly-fishing", "all-inclusive"], price: 4, rating: 4.7, reviews: 49 }),
  s({ name: "Exuma Family Medical Centre", cat: "healthcare", island: EXU, settlement: "George Town", lat: 23.51, lng: -75.79, desc: "A private clinic in George Town with general practice and urgent care.", services: ["Urgent care", "General practice", "Pharmacy"], tags: ["walk-in", "visitors-welcome"], price: 2, rating: 4.3, reviews: 26 }),

  // ── Andros ──
  s({ name: "Fresh Creek Bonefish Guides", cat: "fishing", island: AND, settlement: "Andros Town", lat: 24.705, lng: -77.77, desc: "Independent bonefish guides on the flats of Central Andros.", tags: ["fly-fishing", "half-day"], price: 3, rating: 4.9, reviews: 81, web: false }),
  s({ name: "Mangrove Cay Kitchen", cat: "bahamian-food", sub: ["restaurants"], island: AND, settlement: "Mangrove Cay", lat: 24.25, lng: -77.65, desc: "A family kitchen serving crab and rice, boil fish and johnny cake. Call ahead for dinner.", tags: ["local-food", "family-run", "budget"], price: 1, rating: 4.8, reviews: 23, web: false }),
  s({ name: "Small Hope Reef Divers", cat: "diving", island: AND, settlement: "Small Hope", lat: 24.8, lng: -77.87, desc: "Reef, wall and blue-hole dives on the Andros Barrier Reef.", tags: ["adventure", "reef"], price: 3, rating: 4.7, reviews: 66 }),

  // ── Bimini ──
  s({ name: "Alice Town Sport Fishing Charters", cat: "fishing", sub: ["boat-rentals"], island: BIM, settlement: "Alice Town", lat: 25.726, lng: -79.297, desc: "Gulf Stream charters for wahoo, tuna and marlin in season.", tags: ["deep-sea", "full-day", "boat"], price: 4, rating: 4.6, reviews: 58 }),
  s({ name: "Bimini Bread & Breakfast", cat: "cafes", island: BIM, settlement: "Bailey Town", lat: 25.74, lng: -79.287, desc: "Bimini bread, coffee and breakfast plates.", tags: ["local-food", "breakfast", "budget"], price: 1, rating: 4.5, reviews: 72, hours: everyDay("06:30", "12:00") }),

  // ── Long Island ──
  s({ name: "Clarence Town Freedive Lodge", cat: "hotels", sub: ["diving"], island: LI, settlement: "Clarence Town", lat: 23.1, lng: -74.98, desc: "Rooms and freediving courses minutes from Dean's Blue Hole.", tags: ["adventure", "quiet"], price: 2, rating: 4.6, reviews: 34 }),
  s({ name: "Deadman's Cay Hardware & Home", cat: "hardware", island: LI, settlement: "Deadman's Cay", lat: 23.17, lng: -75.1, desc: "Building supplies, plumbing parts and tools for south Long Island.", tags: ["hurricane-prep"], price: 2, rating: 4.1, reviews: 15 }),

  // ── Cat Island ──  (deliberately no plumbers or mechanics: demonstrates fallback)
  s({ name: "New Bight Beach Bar & Grill", cat: "restaurants", sub: ["bahamian-food", "bars"], island: CAT, settlement: "New Bight", lat: 24.288, lng: -75.425, desc: "Grilled fish, cold Kalik and rake 'n' scrape on Saturday nights.", tags: ["local-food", "beach", "live-music"], price: 1, rating: 4.5, reviews: 39, web: false }),
  s({ name: "Cat Island General Contractors", cat: "construction", sub: ["home-services"], island: CAT, settlement: "Arthur's Town", lat: 24.62, lng: -75.67, desc: "Small builds, repairs and general maintenance across Cat Island.", services: ["Repairs", "Roofing", "Masonry", "Basic plumbing"], tags: ["licensed"], price: 2, rating: 4.2, reviews: 9, serves: [CAT], web: false }),

  // ── Everyday services (fills common gaps) ──
  s({ name: "Harbourside Fitness Club", cat: "community", island: NAS, settlement: "Cable Beach", lat: 25.072, lng: -77.399, desc: "Gym with weights, classes, yoga and day passes for visitors.", services: ["Day pass", "Yoga", "Personal training"], tags: ["visitors-welcome"], price: 2, rating: 4.4, reviews: 61, hours: everyDay("05:30", "21:00") }),
  s({ name: "Fresh Cut Barbershop", cat: "professional", island: NAS, settlement: "Carmichael", lat: 25.016, lng: -77.384, desc: "Walk-in barbershop for cuts, fades and beard trims.", services: ["Haircut", "Fade", "Beard trim", "Kids' cuts"], tags: ["walk-in", "budget"], price: 1, rating: 4.6, reviews: 88, hours: weekdays("09:00", "19:00", ["08:00", "18:00"]) }),
  s({ name: "Island Paws Veterinary Clinic", cat: "community", island: NAS, settlement: "Eastern Road", lat: 25.061, lng: -77.296, desc: "Vet clinic for dogs and cats, with vaccinations, surgery and pet supplies.", services: ["Vaccinations", "Surgery", "Pet food", "Grooming"], price: 2, rating: 4.7, reviews: 42, hours: weekdays("08:30", "17:30", ["09:00", "13:00"]) }),
  s({ name: "Suds & Spin Laundromat", cat: "home-services", island: NAS, settlement: "Carmichael", lat: 25.018, lng: -77.386, desc: "Coin laundry with wash-and-fold service and dry cleaning drop-off.", services: ["Self-service laundry", "Wash and fold", "Dry cleaning"], tags: ["budget"], price: 1, rating: 4.1, reviews: 33, hours: everyDay("07:00", "22:00") }),
  s({ name: "Island Savings Credit Union (sample)", cat: "banks", island: NAS, settlement: "Downtown Nassau", lat: 25.074, lng: -77.344, desc: "Member credit union with a 24-hour ATM, savings accounts and small-business loans.", services: ["ATM", "Savings", "Loans", "Currency exchange"], price: 1, rating: 4.0, reviews: 27 }),
  s({ name: "Sea Breeze Ice Cream Parlour", cat: "cafes", island: NAS, settlement: "Downtown Nassau", lat: 25.0772, lng: -77.3445, desc: "Ice cream and sorbet in local flavours: guava, coconut, sapodilla and rum raisin.", tags: ["family-friendly", "budget", "walkable", "near-cruise-port"], price: 1, rating: 4.6, reviews: 154, hours: everyDay("11:00", "22:00") }),
  s({ name: "Tranquil Tides Spa", cat: "entertainment", island: ELE, settlement: "Harbour Island", lat: 25.503, lng: -76.63, desc: "Massages, facials and couples' treatments in a garden spa.", services: ["Massage", "Couples' massage", "Facials"], tags: ["romantic", "quiet"], price: 3, rating: 4.8, reviews: 51 }),
  s({ name: "IslandWork Jobs Board (sample)", cat: "jobs", island: NAS, settlement: "Downtown Nassau", lat: 25.073, lng: -77.343, desc: "Job listings and CV help for roles across New Providence and the Family Islands.", services: ["Job listings", "CV review", "Hospitality jobs"], serves: ["*"], mobile: true, price: 1, rating: 4.2, reviews: 19 }),

  // ── San Salvador ──
  s({ name: "Cockburn Town Dive Shop", cat: "diving", island: SS, settlement: "Cockburn Town", lat: 24.05, lng: -74.53, desc: "Wall diving on San Salvador's reefs, with gear rental.", tags: ["adventure", "reef"], price: 3, rating: 4.5, reviews: 28 }),
];
