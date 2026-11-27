// Photographs used on the site, with credits. Filled from openly licensed
// sources (Wikimedia Commons). None of these show a listed business: they show
// the islands themselves. Replace with owned photography when available.

export interface Photo {
  src: string;
  alt: string;
  credit: string;
}

export const photos: Record<string, Photo> = {};

export const PHOTO_CREDITS: string[] = Object.values(photos).map((p) => p.credit);

export function islandPhoto(id: string): Photo | undefined {
  return photos[`island-${id}`];
}
