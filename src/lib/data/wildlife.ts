// Wildlife and sea features for the Explore chart. General, well-established
// facts only; locations are approximate and for illustration.

export type Glyph = "pig" | "flamingo" | "parrot" | "iguana" | "shark" | "dolphin" | "turtle" | "whale" | "bonefish" | "conch";

export interface Creature {
  id: string;
  name: string;
  glyph: Glyph;
  lat: number;
  lng: number;
  where: string;
  islandId: string;
  fact: string;
  q: string; // search to run
}

export const creatures: Creature[] = [
  { id: "pigs", name: "Swimming pigs", glyph: "pig", lat: 24.18, lng: -76.46, where: "Big Major Cay, Exuma", islandId: "exuma", fact: "Feral pigs that swim out to visiting boats. Only reachable by boat.", q: "swimming pigs tour" },
  { id: "iguanas", name: "Rock iguanas", glyph: "iguana", lat: 24.75, lng: -76.84, where: "Allan's Cays, northern Exuma", islandId: "exuma", fact: "Endangered Bahamian rock iguanas live on a few small cays. Don't feed them.", q: "things to do in exuma" },
  { id: "flamingos", name: "West Indian flamingos", glyph: "flamingo", lat: 21.15, lng: -73.4, where: "Inagua National Park", islandId: "inagua", fact: "One of the largest breeding colonies of the national bird, on Inagua's salt ponds.", q: "inagua national park" },
  { id: "parrots", name: "Bahama parrots", glyph: "parrot", lat: 25.98, lng: -77.32, where: "Abaco National Park", islandId: "abaco", fact: "The Abaco parrot nests underground in limestone holes in the pine forest.", q: "abaco national park" },
  { id: "hammerheads", name: "Great hammerheads", glyph: "shark", lat: 25.66, lng: -79.33, where: "South Bimini", islandId: "bimini", fact: "Bimini is known for winter dives with great hammerhead sharks.", q: "diving bimini" },
  { id: "dolphins", name: "Wild dolphins", glyph: "dolphin", lat: 26.95, lng: -78.95, where: "Little Bahama Bank", islandId: "grand-bahama", fact: "Atlantic spotted and bottlenose dolphins live on the shallow banks north of Grand Bahama and Bimini.", q: "boat tour grand bahama" },
  { id: "turtles", name: "Sea turtles", glyph: "turtle", lat: 24.85, lng: -77.42, where: "Andros barrier reef", islandId: "andros", fact: "Green and hawksbill turtles graze the seagrass and reefs. They are protected in Bahamian waters.", q: "snorkeling andros" },
  { id: "whales", name: "Sperm whales", glyph: "whale", lat: 26.15, lng: -76.75, where: "Deep water off Abaco", islandId: "abaco", fact: "Sperm whales feed in the deep canyons that drop off near Abaco.", q: "boat charter abaco" },
  { id: "bonefish", name: "Bonefish", glyph: "bonefish", lat: 24.1, lng: -78.1, where: "West Andros flats", islandId: "andros", fact: "Andros's huge shallow flats make it one of the world's best-known bonefishing grounds.", q: "bonefishing andros" },
  { id: "conch", name: "Queen conch", glyph: "conch", lat: 23.4, lng: -77.2, where: "Great Bahama Bank", islandId: "exuma", fact: "The national dish lives in the seagrass of the banks. Leave young conch (no flared lip) in the water.", q: "conch salad" },
];

export interface SeaLabel {
  name: string;
  lat: number;
  lng: number;
  size: number;
  rotate?: number;
  note?: string;
}

export const seaLabels: SeaLabel[] = [
  { name: "Atlantic Ocean", lat: 25.6, lng: -74.6, size: 34 },
  { name: "Straits of Florida", lat: 24.2, lng: -79.35, size: 15, rotate: -82 },
  { name: "Tongue of the Ocean", lat: 24.35, lng: -77.28, size: 14, rotate: -62, note: "over 1,500 m deep" },
  { name: "Exuma Sound", lat: 24.45, lng: -76.0, size: 15, rotate: -38 },
  { name: "Great Bahama Bank", lat: 23.25, lng: -77.75, size: 17, note: "mostly under 10 m deep" },
  { name: "Little Bahama Bank", lat: 27.2, lng: -78.55, size: 15 },
  { name: "Northwest Providence Channel", lat: 26.12, lng: -78.55, size: 13, rotate: -8 },
  { name: "Northeast Providence Channel", lat: 25.92, lng: -76.15, size: 13, rotate: -14 },
  { name: "Old Bahama Channel", lat: 22.25, lng: -77.9, size: 13, rotate: -18 },
  { name: "Crooked Island Passage", lat: 22.95, lng: -74.55, size: 12, rotate: -60 },
  { name: "Caicos Passage", lat: 21.85, lng: -72.8, size: 12, rotate: -50 },
];
