const BASE_URL = 'https://places.pub';
const HEADERS = { Accept: 'application/activity+json' };
const MAX_BARS = 40;

export type Bar = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
};

export type BoundingBox = {
  minLongitude: number;
  minLatitude: number;
  maxLongitude: number;
  maxLatitude: number;
};

type SearchItem = { id: string; type: string; name?: string };

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { headers: HEADERS, signal });
  if (!res.ok) throw new Error(`places.pub ${res.status} for ${url}`);
  return res.json();
}

// places.pub only searches by name, so "bar" matches bars by name; each hit is
// then fetched individually because search results carry no coordinates.
export async function fetchBars(bbox: BoundingBox, signal?: AbortSignal): Promise<Bar[]> {
  const bboxParam = [bbox.minLongitude, bbox.minLatitude, bbox.maxLongitude, bbox.maxLatitude].join(',');
  const search = await getJson<{ items?: SearchItem[] }>(
    `${BASE_URL}/search?q=bar&bbox=${bboxParam}`,
    signal,
  );

  const places = await Promise.all(
    (search.items ?? []).slice(0, MAX_BARS).map(async (item): Promise<Bar | null> => {
      try {
        const place = await getJson<{ name?: string; latitude: number | null; longitude: number | null }>(
          item.id,
          signal,
        );
        if (place.latitude == null || place.longitude == null) return null;
        return {
          id: item.id,
          name: place.name ?? item.name ?? 'Bar',
          latitude: place.latitude,
          longitude: place.longitude,
        };
      } catch {
        return null;
      }
    }),
  );

  return places.filter((p): p is Bar => p !== null);
}
