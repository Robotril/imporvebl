// Photographs used on the site, with credits. "Bahamas Search" photos are our
// own; the rest are openly licensed from Wikimedia Commons and show the islands
// themselves, never a listed business. CC BY-SA images are used unaltered
// (cropped only by layout).

export interface Photo {
  src: string;
  alt: string;
  credit: string;
  position?: string; // CSS object-position
}

const P = (file: string, alt: string, credit: string, position?: string): Photo => ({ src: `/photos/${file}`, alt, credit, position });

export const photos: Record<string, Photo> = {
  hero: P("exuma-bank-aerial.jpg", "The Exuma cays from the air: a line of sand where deep blue water meets the shallow bank", "Exumas from the air, Rüdiger Stehn, CC BY-SA 2.0", "8% 78%"),
  "island-nassau-paradise-island": P("nassau-aerial.jpg", "Downtown Nassau from the air, with the harbour and Paradise Island behind", "Nassau aerial view, Quintin Soloviev, CC BY 4.0"),
  "island-grand-bahama": P("lucaya-beach.jpg", "Lucaya Beach on Grand Bahama, a long white beach with clear shallow water", "Lucaya Beach, Pietro, CC BY-SA 3.0"),
  "island-abaco": P("hope-town.jpg", "Painted clapboard houses behind a picket fence in Hope Town, Elbow Cay", "Hope Town, Rüdiger Stehn, CC BY-SA 2.0"),
  "island-eleuthera-harbour-island": P("bs-eleuthera-beach-deck.jpg", "A weathered deck looking over sea grass to a white beach with umbrellas and turquoise water, Eleuthera", "Bahamas Search", "50% 70%"),
  "island-exuma": P("bs-exuma-sandbar.jpg", "Turquoise water stretching to a long white sandbar with boats, Exuma", "Bahamas Search", "50% 60%"),
  "island-andros": P("andros-aerial.jpg", "The coast of Andros from the air, with shallow flats and the deep Tongue of the Ocean", "Conch Sound, Andros, Jstuby, CC0"),
  "island-long-island": P("bs-long-island-beach.jpg", "An empty white-sand beach and turquoise water under big clouds, Long Island", "Bahamas Search", "50% 55%"),
  "island-san-salvador": P("san-salvador.jpg", "An inland lake on San Salvador under a wide sky", "San Salvador, Rüdiger Stehn, CC BY-SA 2.0"),
  "exp-pigs": P("big-major-cay-pigs.jpg", "Pigs wading in clear water at Big Major Cay, Exuma, with gulls on the sand", "Pigs on the beach, cdorobek, CC BY 2.0"),
  "exp-bluehole": P("bs-deans-blue-hole.jpg", "Dean's Blue Hole, Long Island, with the freediving platform on the deep water", "Bahamas Search", "50% 60%"),
  "exp-pinksand": P("pink-sands.jpg", "Pink Sands Beach on Harbour Island, pale pink sand and turquoise water", "Pink Sands Beach, Mike's Birds, CC BY-SA 2.0"),
  "exp-sunset": P("staniel-cay-sunset.jpg", "The sun setting over the sea at Staniel Cay", "Staniel Cay, cogdogblog, CC0"),
  "exp-longisland": P("long-island-boat.jpg", "The bow of a blue wooden boat with coiled rope, Long Island", "Long Island, Rüdiger Stehn, CC BY-SA 2.0"),
  cta: P("cable-beach-1988.jpg", "Cable Beach, New Providence, in 1988", "Cable Beach 1988, Rüdiger Stehn, CC BY-SA 2.0"),
};

export const PHOTO_CREDITS: string[] = [...new Set(Object.values(photos).map((p) => p.credit))];

export function islandPhoto(id: string): Photo | undefined {
  return photos[`island-${id}`];
}
