const PLACES_URL = 'https://places.pub';
const MAX_BARS = 40;
// places.pub only searches by name, so skip names that merely contain "bar" (barber, Bartholinsgade...)
const BAR_NAME = /(^|[^\p{L}])(bar|baren|bars|pub)([^\p{L}]|$)|(øl|vin|cocktail|wine|beer|gin|kaffe)bar(en)?([^\p{L}]|$)/iu;

export type Bar = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  minBeerPrice: number;
  maxBeerPrice: number;
};

// places.pub has no price data, so prices are hardcoded placeholders derived from the place id.
// The same bar always gets the same range.
function placeholderPriceRange(id: string) {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  const min = 35 + (hash % 10) * 5; // 35-80 kr
  const max = min + 5 + (Math.floor(hash / 10) % 5) * 5; // 5-25 kr above the minimum
  return { minBeerPrice: min, maxBeerPrice: max };
}

type SearchResult = { items?: { id: string; type: string; name?: string }[] };
type PlaceResult = { name?: string; latitude?: number; longitude?: number };

const headers = { Accept: 'application/activity+json' };

async function search(query: string, bbox: string, signal?: AbortSignal) {
  const res = await fetch(
    `${PLACES_URL}/search?q=${encodeURIComponent(query)}&bbox=${bbox}`,
    { headers, signal },
  );
  if (!res.ok) return [];
  const data: SearchResult = await res.json();
  return data.items ?? [];
}

async function fetchPlace(id: string, signal?: AbortSignal): Promise<Bar | null> {
  const res = await fetch(id, { headers, signal });
  if (!res.ok) return null;
  const place: PlaceResult = await res.json();
  if (!place.name || place.latitude == null || place.longitude == null) return null;
  return {
    id,
    name: place.name,
    latitude: place.latitude,
    longitude: place.longitude,
    ...placeholderPriceRange(id),
  };
}

export async function fetchBarsNear(
  center: { latitude: number; longitude: number },
  radiusDeg = 0.02,
  signal?: AbortSignal,
): Promise<Bar[]> {
  const bbox = [
    center.longitude - radiusDeg,
    center.latitude - radiusDeg,
    center.longitude + radiusDeg,
    center.latitude + radiusDeg,
  ].join(',');

  const results = await Promise.all([search('bar', bbox, signal), search('pub', bbox, signal)]);
  const ids = new Set<string>();
  for (const item of results.flat()) {
    if (item.type === 'Place' && item.name && item.id.includes('/node/') && BAR_NAME.test(item.name)) {
      ids.add(item.id);
    }
  }

  // Search results carry no coordinates, so each place has to be fetched individually
  const places = await Promise.all(
    [...ids].slice(0, MAX_BARS).map((id) => fetchPlace(id, signal).catch(() => null)),
  );
  return places.filter((p): p is Bar => p !== null);
}
