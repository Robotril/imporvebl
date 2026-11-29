import type { Listing } from "../types";

// Real public places and public services, described from general public
// knowledge. We deliberately store NO phone numbers, opening hours or ratings
// for these: those change and must come from the operator or an official
// source before they are shown. Each record says where it came from.

type P = Omit<Listing, "slug" | "tier" | "verification" | "updatedAt" | "locations"> & {
  island: string;
  settlement: string;
  lat: number;
  lng: number;
};

const raw: P[] = [
  // ── Nassau & Paradise Island ──
  { id: "pl-cable-beach", kind: "place", name: "Cable Beach", categoryId: "beaches", island: "nassau-paradise-island", settlement: "Cable Beach", lat: 25.075, lng: -77.405, description: "A long, calm stretch of white sand on New Providence's north shore, lined with resorts and open to the public.", tags: ["public", "free", "family-friendly", "swimming", "water-sports"] },
  { id: "pl-junkanoo-beach", kind: "place", name: "Junkanoo Beach", altNames: ["Long Wharf Beach"], categoryId: "beaches", island: "nassau-paradise-island", settlement: "Downtown Nassau", lat: 25.077, lng: -77.35, description: "The public beach closest to downtown and the cruise port, with food and drink stands along the sand.", tags: ["public", "free", "walkable", "near-cruise-port"] },
  { id: "pl-cabbage-beach", kind: "place", name: "Cabbage Beach", categoryId: "beaches", island: "nassau-paradise-island", settlement: "Paradise Island", lat: 25.087, lng: -77.32, description: "Paradise Island's long north-facing beach. Public access paths run between the hotels; waves and currents can be strong.", tags: ["public", "free", "swimming"] },
  { id: "pl-love-beach", kind: "place", name: "Love Beach", categoryId: "beaches", island: "nassau-paradise-island", settlement: "Love Beach", lat: 25.064, lng: -77.485, description: "A quieter west-end beach with snorkelling on the nearby reef.", tags: ["public", "free", "quiet", "snorkeling"] },
  { id: "pl-fish-fry", kind: "place", name: "Arawak Cay Fish Fry", altNames: ["The Fish Fry", "Arawak Cay"], categoryId: "fish-fry", subcategories: ["bahamian-food"], island: "nassau-paradise-island", settlement: "Arawak Cay", lat: 25.079, lng: -77.36, description: "A row of brightly painted restaurants and conch stands west of downtown, where Nassau goes for conch salad, fried fish and music. Individual vendors set their own hours.", tags: ["local-food", "conch", "late-night", "live-music", "budget"] },
  { id: "pl-potters-cay", kind: "place", name: "Potter's Cay Dock", categoryId: "fish-fry", subcategories: ["ferries", "seafood"], island: "nassau-paradise-island", settlement: "Downtown Nassau", lat: 25.077, lng: -77.32, description: "The working dock under the Paradise Island bridge: fresh fish and conch stalls, and the departure point for most mail boats to the Family Islands.", tags: ["local-food", "conch", "mail-boat", "budget", "fresh-fish"] },
  { id: "pl-queens-staircase", kind: "place", name: "Queen's Staircase", categoryId: "parks", island: "nassau-paradise-island", settlement: "Downtown Nassau", lat: 25.073, lng: -77.338, description: "Sixty-six steps cut into limestone by enslaved people in the late 18th century, leading up to Fort Fincastle.", tags: ["history", "free", "walkable", "landmark"] },
  { id: "pl-fort-fincastle", kind: "place", name: "Fort Fincastle", categoryId: "parks", island: "nassau-paradise-island", settlement: "Downtown Nassau", lat: 25.072, lng: -77.337, description: "A small 18th-century fort on Bennet's Hill with views over the harbour, beside the Water Tower.", tags: ["history", "landmark", "views"] },
  { id: "pl-fort-charlotte", kind: "place", name: "Fort Charlotte", categoryId: "parks", island: "nassau-paradise-island", settlement: "Downtown Nassau", lat: 25.074, lng: -77.364, description: "The largest fort on New Providence, built in the 1780s, with dungeons and harbour views.", tags: ["history", "landmark", "family-friendly"] },
  { id: "pl-clifton", kind: "place", name: "Clifton Heritage National Park", categoryId: "parks", island: "nassau-paradise-island", settlement: "Adelaide", lat: 25.0, lng: -77.545, description: "A national park on the western tip of New Providence with Lucayan, plantation and 19th-century sites, coastal trails and snorkelling.", tags: ["history", "nature", "snorkeling", "trail"] },
  { id: "pl-straw-market", kind: "place", name: "Nassau Straw Market", categoryId: "shopping", island: "nassau-paradise-island", settlement: "Downtown Nassau", lat: 25.077, lng: -77.343, description: "The covered market on Bay Street where vendors sell straw work, wood carvings and souvenirs. Ask whether pieces are made locally.", tags: ["souvenirs", "crafts", "walkable", "near-cruise-port"] },
  { id: "pl-nag", kind: "place", name: "National Art Gallery of The Bahamas", categoryId: "parks", subcategories: ["entertainment"], island: "nassau-paradise-island", settlement: "Downtown Nassau", lat: 25.074, lng: -77.345, description: "The national collection of Bahamian art, housed in the restored Villa Doyle.", tags: ["culture", "art", "museum", "rainy-day"] },
  { id: "pl-lpia", kind: "service", name: "Lynden Pindling International Airport", altNames: ["LPIA", "Nassau Airport", "NAS"], categoryId: "airports", island: "nassau-paradise-island", settlement: "Windsor Field", lat: 25.039, lng: -77.466, description: "The country's main international airport, about 25 minutes west of downtown Nassau. Licensed taxis wait outside arrivals; domestic flights to the Family Islands leave from here.", tags: ["airport", "taxis", "domestic-flights"] },
  { id: "pl-jitney", kind: "service", name: "Nassau jitney (public bus) network", altNames: ["jitney", "bus"], categoryId: "transportation", island: "nassau-paradise-island", settlement: "Downtown Nassau", lat: 25.077, lng: -77.345, description: "Privately operated minibuses run fixed routes from downtown (around Bay Street and Frederick Street) to most districts during the day. Pay the driver in cash; ask for your stop by name.", tags: ["budget", "public-transport", "cash"] },
  { id: "pl-pmh", kind: "service", name: "Princess Margaret Hospital", altNames: ["PMH"], categoryId: "healthcare", island: "nassau-paradise-island", settlement: "Downtown Nassau", lat: 25.07, lng: -77.335, description: "The main public hospital in Nassau, with the country's principal emergency department. In an emergency, call 919 or 911.", tags: ["hospital", "emergency", "public"] },
  { id: "pl-passport", kind: "service", name: "Passport Office", categoryId: "government", island: "nassau-paradise-island", settlement: "Downtown Nassau", lat: 25.07, lng: -77.35, description: "The government office that issues Bahamian passports. Check the Ministry of Foreign Affairs for current requirements, appointments and fees before you go.", tags: ["government", "passport"] },
  { id: "pl-road-traffic", kind: "service", name: "Road Traffic Department", categoryId: "government", island: "nassau-paradise-island", settlement: "Nassau", lat: 25.06, lng: -77.35, description: "Driver's licences, vehicle licensing and inspections. Requirements and locations change; confirm on the official government website.", tags: ["government", "drivers-license", "vehicle"] },
  { id: "pl-nib", kind: "service", name: "National Insurance Board", altNames: ["NIB"], categoryId: "government", island: "nassau-paradise-island", settlement: "Nassau", lat: 25.06, lng: -77.34, description: "Social security contributions, benefits and NIB cards. Local offices operate on several islands.", tags: ["government", "national-insurance"] },
  { id: "pl-bpl", kind: "service", name: "Bahamas Power and Light", altNames: ["BPL"], categoryId: "utilities", island: "nassau-paradise-island", settlement: "Nassau", lat: 25.05, lng: -77.32, description: "The electricity utility for New Providence and most Family Islands. Report outages and pay bills through BPL's official channels.", tags: ["utility", "electricity"] },
  { id: "pl-wsc", kind: "service", name: "Water & Sewerage Corporation", categoryId: "utilities", island: "nassau-paradise-island", settlement: "Nassau", lat: 25.04, lng: -77.35, description: "The public water and sewerage utility.", tags: ["utility", "water"] },
  { id: "pl-ub", kind: "service", name: "University of The Bahamas", altNames: ["UB"], categoryId: "schools", island: "nassau-paradise-island", settlement: "Oakes Field", lat: 25.06, lng: -77.36, description: "The national university, with its main campus at Oakes Field in Nassau and a campus in Grand Bahama.", tags: ["university", "education"] },
  { id: "pl-police", kind: "service", name: "Royal Bahamas Police Force", altNames: ["police"], categoryId: "government", island: "nassau-paradise-island", settlement: "Nassau", lat: 25.07, lng: -77.34, description: "The national police force, with stations on every inhabited island. In an emergency, call 919 or 911.", servesIslands: ["*"], tags: ["emergency", "police", "public"] },
  { id: "pl-post", kind: "service", name: "Bahamas Postal Service", altNames: ["post office"], categoryId: "government", island: "nassau-paradise-island", settlement: "Nassau", lat: 25.07, lng: -77.345, description: "The national postal service, with post offices across New Providence and the Family Islands.", servesIslands: ["*"], tags: ["post", "public"] },

  // ── Grand Bahama ──
  { id: "pl-lucayan-np", kind: "place", name: "Lucayan National Park", categoryId: "parks", subcategories: ["beaches"], island: "grand-bahama", settlement: "High Rock", lat: 26.62, lng: -78.33, description: "Mangrove boardwalks, one of the world's longest charted underwater cave systems and Gold Rock Beach, a wide beach that appears at low tide.", tags: ["nature", "caves", "beach", "trail"] },
  { id: "pl-gold-rock", kind: "place", name: "Gold Rock Beach", categoryId: "beaches", island: "grand-bahama", settlement: "High Rock", lat: 26.6, lng: -78.33, description: "A broad, shallow beach in Lucayan National Park, best visited at low tide.", tags: ["public", "quiet", "nature"] },
  { id: "pl-taino", kind: "place", name: "Taino Beach", categoryId: "beaches", island: "grand-bahama", settlement: "Lucaya", lat: 26.505, lng: -78.635, description: "A calm public beach east of Lucaya with beach bars and shallow water.", tags: ["public", "family-friendly", "free"] },
  { id: "pl-port-lucaya", kind: "place", name: "Port Lucaya Marketplace", categoryId: "shopping", subcategories: ["restaurants", "bars"], island: "grand-bahama", settlement: "Lucaya", lat: 26.51, lng: -78.645, description: "A waterfront marketplace of shops, bars and restaurants around a bandstand, beside the marina.", tags: ["walkable", "souvenirs", "live-music", "waterfront"] },
  { id: "pl-fpo", kind: "service", name: "Grand Bahama International Airport", altNames: ["FPO", "Freeport airport"], categoryId: "airports", island: "grand-bahama", settlement: "Freeport", lat: 26.558, lng: -78.695, description: "Freeport's airport, with flights to Nassau and Florida.", tags: ["airport"] },
  { id: "pl-rand", kind: "service", name: "Rand Memorial Hospital", categoryId: "healthcare", island: "grand-bahama", settlement: "Freeport", lat: 26.53, lng: -78.7, description: "The public hospital for Grand Bahama. In an emergency, call 919 or 911.", tags: ["hospital", "emergency", "public"] },

  // ── Abaco ──
  { id: "pl-elbow-reef", kind: "place", name: "Elbow Reef Lighthouse", categoryId: "parks", island: "abaco", settlement: "Hope Town", lat: 26.54, lng: -76.96, description: "The red-and-white striped lighthouse over Hope Town harbour, one of the last hand-wound kerosene lighthouses in the world.", tags: ["landmark", "history", "views"] },
  { id: "pl-treasure-cay-beach", kind: "place", name: "Treasure Cay Beach", categoryId: "beaches", island: "abaco", settlement: "Treasure Cay", lat: 26.67, lng: -77.28, description: "A long crescent of very fine white sand on a shallow, sheltered bay.", tags: ["public", "family-friendly", "swimming"] },
  { id: "pl-abaco-np", kind: "place", name: "Abaco National Park", categoryId: "parks", island: "abaco", settlement: "Sandy Point", lat: 25.95, lng: -77.25, description: "Pine forest in southern Abaco protecting the nesting area of the Abaco parrot.", tags: ["nature", "birding"] },

  // ── Eleuthera & Harbour Island ──
  { id: "pl-pink-sands", kind: "place", name: "Pink Sands Beach", categoryId: "beaches", island: "eleuthera-harbour-island", settlement: "Harbour Island", lat: 25.505, lng: -76.625, description: "Three miles of pale pink sand on Harbour Island's Atlantic side, tinted by crushed shells.", tags: ["public", "free", "iconic", "swimming"] },
  { id: "pl-glass-window", kind: "place", name: "Glass Window Bridge", categoryId: "parks", island: "eleuthera-harbour-island", settlement: "Gregory Town", lat: 25.43, lng: -76.6, description: "A narrow point where only a bridge separates the deep blue Atlantic from the calm green Bight. Stay back in rough weather.", tags: ["landmark", "views", "free"] },
  { id: "pl-queens-baths", kind: "place", name: "Queen's Baths", categoryId: "beaches", island: "eleuthera-harbour-island", settlement: "Gregory Town", lat: 25.43, lng: -76.6, description: "Rock pools on the Atlantic shore near the Glass Window, warmed by the sun at low tide.", tags: ["free", "nature", "swimming"] },
  { id: "pl-preachers-cave", kind: "place", name: "Preacher's Cave", categoryId: "parks", island: "eleuthera-harbour-island", settlement: "North Eleuthera", lat: 25.55, lng: -76.72, description: "A large cave where the Eleutheran Adventurers sheltered after a shipwreck in the 1640s.", tags: ["history", "caves"] },
  { id: "pl-levy", kind: "place", name: "Leon Levy Native Plant Preserve", categoryId: "parks", island: "eleuthera-harbour-island", settlement: "Governor's Harbour", lat: 25.19, lng: -76.23, description: "A Bahamas National Trust preserve of native plants, with trails and a medicinal plant garden.", tags: ["nature", "trail", "family-friendly"] },
  { id: "pl-ocean-hole", kind: "place", name: "Ocean Hole", categoryId: "parks", island: "eleuthera-harbour-island", settlement: "Rock Sound", lat: 24.87, lng: -76.15, description: "An inland blue hole in Rock Sound, connected to the sea and full of fish.", tags: ["blue-hole", "free", "family-friendly"] },
  { id: "pl-lighthouse-beach", kind: "place", name: "Lighthouse Beach", categoryId: "beaches", island: "eleuthera-harbour-island", settlement: "Bannerman Town", lat: 24.62, lng: -76.15, description: "A remote pink-sand beach at the southern tip of Eleuthera, reached by a rough road.", tags: ["quiet", "remote", "free"] },

  // ── Exuma ──
  { id: "pl-pig-beach", kind: "place", name: "Big Major Cay (Pig Beach)", altNames: ["Pig Beach", "swimming pigs"], categoryId: "tours", subcategories: ["beaches"], island: "exuma", settlement: "Staniel Cay", lat: 24.183, lng: -76.457, description: "The uninhabited cay where feral pigs swim out to boats. Reached only by boat; tours run from Staniel Cay, Great Exuma and Nassau.", tags: ["iconic", "boat-only", "family-friendly"] },
  { id: "pl-ecls", kind: "place", name: "Exuma Cays Land and Sea Park", categoryId: "parks", subcategories: ["diving"], island: "exuma", settlement: "Warderick Wells", lat: 24.39, lng: -76.63, description: "The first land-and-sea park of its kind in the world, a no-take marine reserve run by the Bahamas National Trust. Reached by boat.", tags: ["nature", "snorkeling", "boat-only", "protected"] },
  { id: "pl-thunderball", kind: "place", name: "Thunderball Grotto", categoryId: "diving", subcategories: ["tours"], island: "exuma", settlement: "Staniel Cay", lat: 24.17, lng: -76.445, description: "A hollow cay off Staniel Cay you can snorkel into at low tide, with shafts of light through the roof.", tags: ["snorkeling", "boat-only", "iconic"] },
  { id: "pl-tropic-beach", kind: "place", name: "Tropic of Cancer Beach", categoryId: "beaches", island: "exuma", settlement: "Little Exuma", lat: 23.43, lng: -75.62, description: "A wide, quiet beach on Little Exuma close to the line of the Tropic of Cancer.", tags: ["quiet", "free", "swimming"] },
  { id: "pl-coco-plum", kind: "place", name: "Coco Plum Beach", categoryId: "beaches", island: "exuma", settlement: "George Town", lat: 23.56, lng: -75.87, description: "A shallow, sandy beach with sandbars at low tide, north of George Town.", tags: ["family-friendly", "free", "sandbar"] },
  { id: "pl-ggt", kind: "service", name: "Exuma International Airport", altNames: ["GGT", "George Town airport"], categoryId: "airports", island: "exuma", settlement: "Moss Town", lat: 23.562, lng: -75.878, description: "The main airport for Great Exuma, about 15 minutes from George Town.", tags: ["airport"] },

  // ── Andros ──
  { id: "pl-andros-reef", kind: "place", name: "Andros Barrier Reef", categoryId: "diving", island: "andros", settlement: "Andros Town", lat: 24.7, lng: -77.72, description: "One of the longest barrier reefs in the world, running beside the deep Tongue of the Ocean along Andros's east coast.", tags: ["diving", "snorkeling", "reef"] },
  { id: "pl-capt-bill", kind: "place", name: "Captain Bill's Blue Hole", categoryId: "parks", island: "andros", settlement: "Small Hope", lat: 24.8, lng: -77.88, description: "An inland blue hole in Central Andros with a platform for swimming.", tags: ["blue-hole", "swimming", "nature"] },

  // ── Bimini ──
  { id: "pl-bimini-road", kind: "place", name: "Bimini Road", categoryId: "diving", island: "bimini", settlement: "North Bimini", lat: 25.77, lng: -79.28, description: "A line of flat limestone blocks in shallow water off North Bimini, a popular snorkel and dive site.", tags: ["snorkeling", "boat-only"] },
  { id: "pl-radio-beach", kind: "place", name: "Radio Beach", categoryId: "beaches", island: "bimini", settlement: "Alice Town", lat: 25.73, lng: -79.3, description: "The main public beach on North Bimini, a short walk from Alice Town.", tags: ["public", "free", "walkable"] },

  // ── Long Island ──
  { id: "pl-deans", kind: "place", name: "Dean's Blue Hole", categoryId: "parks", subcategories: ["beaches", "diving"], island: "long-island", settlement: "Clarence Town", lat: 23.107, lng: -75.01, description: "A blue hole more than 200 metres deep beside a sheltered beach, and a venue for international freediving.", tags: ["blue-hole", "iconic", "swimming", "free"] },
  { id: "pl-columbus-li", kind: "place", name: "Columbus Monument, Long Island", categoryId: "parks", island: "long-island", settlement: "Seymour's", lat: 23.65, lng: -75.33, description: "A monument on a headland at the north end with wide views of the coast.", tags: ["landmark", "views"] },

  // ── Cat Island ──
  { id: "pl-hermitage", kind: "place", name: "The Hermitage, Mount Alvernia", categoryId: "parks", island: "cat-island", settlement: "New Bight", lat: 24.29, lng: -75.41, description: "A small stone monastery built by Father Jerome on top of Mount Alvernia, the highest point in The Bahamas.", tags: ["landmark", "history", "views", "trail"] },
  { id: "pl-fernandez", kind: "place", name: "Fernandez Bay beach", categoryId: "beaches", island: "cat-island", settlement: "Fernandez Bay", lat: 24.33, lng: -75.475, description: "A calm, west-facing bay with soft sand and sunsets.", tags: ["quiet", "sunset", "swimming"] },

  // ── San Salvador ──
  { id: "pl-dixon-hill", kind: "place", name: "Dixon Hill Lighthouse", categoryId: "parks", island: "san-salvador", settlement: "United Estates", lat: 24.09, lng: -74.45, description: "A 19th-century lighthouse with views across the island's lakes and reef.", tags: ["landmark", "views", "history"] },

  // ── Inagua ──
  { id: "pl-inagua-np", kind: "place", name: "Inagua National Park", categoryId: "parks", island: "inagua", settlement: "Matthew Town", lat: 21.1, lng: -73.4, description: "Wetlands and salt ponds home to one of the largest breeding colonies of West Indian flamingos. Visits are arranged through the Bahamas National Trust.", tags: ["nature", "flamingos", "birding"] },
];

// Photographs of the places themselves: our own (Bahamas Search) or openly licensed (see photos.ts).
const PLACE_PHOTOS: Record<string, [string, string]> = {
  "pl-pink-sands": ["/photos/pink-sands.jpg", "Photo: Mike's Birds, CC BY-SA 2.0, via Wikimedia Commons"],
  "pl-deans": ["/photos/bs-deans-blue-hole.jpg", "Photo: Bahamas Search"],
  "pl-columbus-li": ["/photos/bs-columbus-monument-view.jpg", "Photo: Bahamas Search (view from the monument)"],
  "pl-ggt": ["/photos/bs-exuma-airport.jpg", "Photo: Bahamas Search"],
  "pl-pig-beach": ["/photos/big-major-cay-pigs.jpg", "Photo: cdorobek, CC BY 2.0, via Wikimedia Commons"],
  "pl-cable-beach": ["/photos/cable-beach-1988.jpg", "Photo (1988): Rüdiger Stehn, CC BY-SA 2.0, via Wikimedia Commons"],
};

export const places: Listing[] = raw.map(({ island, settlement, lat, lng, ...p }) => ({
  ...p,
  ...(PLACE_PHOTOS[p.id] ? { photo: PLACE_PHOTOS[p.id][0], photoCredit: PLACE_PHOTOS[p.id][1] } : {}),
  slug: slugify(p.name),
  tier: "free",
  verification: "public",
  updatedAt: "2026-11-01",
  source: "General public information. Confirm access, hours and conditions locally.",
  locations: [{ id: `${p.id}-loc`, islandId: island, settlement, lat, lng }],
}));

export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
