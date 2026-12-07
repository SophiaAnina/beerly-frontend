import { Bar, BarBeer } from './api';

export type BarFilters = {
  query: string;
  atmosphereIds: string[];
  characteristicIds: string[];
  beerTypeIds: string[];
  maxPrice: number | null;
};
export type PriceRange = { min: number; max: number };

export const emptyFilters: BarFilters = { query: '', atmosphereIds: [], characteristicIds: [], beerTypeIds: [], maxPrice: null };

export const hasActiveFilters = (f: BarFilters) =>
  f.query.trim() !== '' ||
  f.atmosphereIds.length > 0 ||
  f.characteristicIds.length > 0 ||
  f.beerTypeIds.length > 0 ||
  f.maxPrice !== null;

// Beer types currently served at each bar (inactive beers don't count).
export function beerTypesByBar(barBeers: BarBeer[]): Map<string, Set<string>> {
  const types = new Map<string, Set<string>>();
  for (const { bar, beer, bar_beer_is_active } of barBeers) {
    if (!bar_beer_is_active || !beer.beer_type) continue;
    const set = types.get(bar.bar_id) ?? new Set<string>();
    set.add(beer.beer_type.beer_type_id);
    types.set(bar.bar_id, set);
  }
  return types;
}

export function priceRangeByBar(barBeers: BarBeer[]): Map<string, PriceRange> {
  const ranges = new Map<string, PriceRange>();
  for (const { bar, bar_beer_price, bar_beer_is_active } of barBeers) {
    if (!bar_beer_is_active) continue;
    const range = ranges.get(bar.bar_id);
    ranges.set(bar.bar_id, {
      min: Math.min(range?.min ?? Infinity, bar_beer_price),
      max: Math.max(range?.max ?? -Infinity, bar_beer_price),
    });
  }
  return ranges;
}

// Names of the beers currently served at each bar (inactive beers don't count).
export function beerNamesByBar(barBeers: BarBeer[]): Map<string, string[]> {
  const names = new Map<string, string[]>();
  for (const { bar, beer, bar_beer_is_active } of barBeers) {
    if (!bar_beer_is_active) continue;
    const list = names.get(bar.bar_id) ?? [];
    if (!list.includes(beer.beer_name)) list.push(beer.beer_name);
    names.set(bar.bar_id, list);
  }
  return names;
}

export const cheapestBeerByBar = (barBeers: BarBeer[]) =>
  new Map([...priceRangeByBar(barBeers)].map(([id, range]) => [id, range.min]));

export const formatPriceRange = ({ min, max }: PriceRange) => (min === max ? `${min} kr` : `${min}-${max} kr`);

export function filterBars(
  bars: Bar[],
  filters: BarFilters,
  cheapest: Map<string, number>,
  beerTypes: Map<string, Set<string>>,
): Bar[] {
  const query = filters.query.trim().toLowerCase();
  return bars.filter(
    (bar) =>
      `${bar.bar_name} ${bar.bar_address}`.toLowerCase().includes(query) &&
      filters.atmosphereIds.every((id) => bar.atmospheres.some((a) => a.atmosphere_id === id)) &&
      filters.characteristicIds.every((id) => bar.characteristics.some((c) => c.characteristic_id === id)) &&
      filters.beerTypeIds.every((id) => beerTypes.get(bar.bar_id)?.has(id)) &&
      (filters.maxPrice === null || (cheapest.get(bar.bar_id) ?? Infinity) <= filters.maxPrice),
  );
}
