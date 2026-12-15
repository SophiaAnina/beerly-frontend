// Bars and pubs from Geoapify Places; the key comes from .env.
const TOKEN = process.env.EXPO_PUBLIC_GEOAPIFY_TOKEN;

export type PlaceBar = { id: string; name: string; address: string; latitude: number; longitude: number };
export type MapRegion = { latitude: number; longitude: number; latitudeDelta: number; longitudeDelta: number };

export async function fetchBarsInRegion(region: MapRegion, signal?: AbortSignal): Promise<PlaceBar[]> {
  if (!TOKEN) return [];
  const west = region.longitude - region.longitudeDelta / 2;
  const east = region.longitude + region.longitudeDelta / 2;
  const north = region.latitude + region.latitudeDelta / 2;
  const south = region.latitude - region.latitudeDelta / 2;
  const query = new URLSearchParams({
    categories: 'catering.bar,catering.pub',
    filter: `rect:${west},${north},${east},${south}`,
    limit: '50',
    apiKey: TOKEN,
  });
  const response = await fetch(`https://api.geoapify.com/v2/places?${query}`, { signal });
  if (!response.ok) {
    console.warn(`Bar search failed: ${response.status}`);
    return [];
  }
  const { features }: {
    features: { properties: { place_id: string; name?: string; formatted: string; lat: number; lon: number } }[];
  } = await response.json();
  return features
    .filter(({ properties }) => properties.name)
    .map(({ properties }) => ({
      id: properties.place_id,
      name: properties.name as string,
      address: properties.formatted,
      latitude: properties.lat,
      longitude: properties.lon,
    }));
}
