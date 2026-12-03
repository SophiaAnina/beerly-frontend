import { API_URL } from '@/constants/api';

export type BackendBar = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  minBeerPrice: number | null;
  maxBeerPrice: number | null;
};

export type SearchResult = BackendBar & {
  atmospheres: string[];
  beers: { id: string; name: string; type: string; price: number; matchesQuery: boolean }[];
};

export type SearchFilters = {
  query: string;
  atmosphereIds: string[];
  beerTypeIds: string[];
  maxPrice: number | null;
};

type BarResponse = {
  bar_id: string;
  bar_name: string;
  bar_latitude: string | number;
  bar_longitude: string | number;
  min_beer_price: number | null;
  max_beer_price: number | null;
};

type SearchResponse = BarResponse & {
  atmospheres: { atmosphere_name: string }[];
  beers: { bar_beer_id: string; beer_name: string; beer_type_name: string; price: number; matches_query: boolean }[];
};

const toBar = (bar: BarResponse): BackendBar => ({
  id: bar.bar_id,
  name: bar.bar_name,
  // TypeORM returns decimal columns as strings
  latitude: Number(bar.bar_latitude),
  longitude: Number(bar.bar_longitude),
  minBeerPrice: bar.min_beer_price,
  maxBeerPrice: bar.max_beer_price,
});

export async function fetchBackendBars(signal?: AbortSignal): Promise<BackendBar[]> {
  const res = await fetch(`${API_URL}/bars`, { signal });
  if (!res.ok) return [];
  const bars: BarResponse[] = await res.json();
  return bars.map(toBar);
}

export const hasActiveSearch = (filters: SearchFilters) =>
  filters.query.trim() !== '' ||
  filters.atmosphereIds.length > 0 ||
  filters.beerTypeIds.length > 0 ||
  filters.maxPrice !== null;

export async function searchBars(filters: SearchFilters, signal?: AbortSignal): Promise<SearchResult[]> {
  const params = new URLSearchParams();
  if (filters.query.trim()) params.set('q', filters.query.trim());
  if (filters.atmosphereIds.length) params.set('atmosphere_ids', filters.atmosphereIds.join(','));
  if (filters.beerTypeIds.length) params.set('beer_type_ids', filters.beerTypeIds.join(','));
  if (filters.maxPrice !== null) params.set('max_price', String(filters.maxPrice));

  const res = await fetch(`${API_URL}/bars/search?${params}`, { signal });
  if (!res.ok) throw new Error(`Search failed (${res.status})`);
  const bars: SearchResponse[] = await res.json();
  return bars.map((bar) => ({
    ...toBar(bar),
    atmospheres: bar.atmospheres.map((a) => a.atmosphere_name),
    beers: bar.beers.map((beer) => ({
      id: beer.bar_beer_id,
      name: beer.beer_name,
      type: beer.beer_type_name,
      price: beer.price,
      matchesQuery: beer.matches_query,
    })),
  }));
}

export function formatPriceRange(min: number | null, max: number | null): string | undefined {
  if (min == null && max == null) return undefined;
  if (min == null || max == null || min === max) return `${min ?? max} kr`;
  return `${min}-${max} kr`;
}
