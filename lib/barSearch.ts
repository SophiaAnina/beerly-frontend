import { Bar, BarBeer } from './api';

export type BarFilters = {
  query: string;
  atmosphereIds: string[];
  characteristicIds: string[];
  // Highest accepted price per beer; null means any price.
  maxPrice: number | null;
};

export const emptyFilters: BarFilters = { query: '', atmosphereIds: [], characteristicIds: [], maxPrice: null };

export const hasActiveFilters = (filters: BarFilters) =>
  filters.query.trim() !== '' ||
  filters.atmosphereIds.length > 0 ||
  filters.characteristicIds.length > 0 ||
  filters.maxPrice !== null;

// Case- and accent-insensitive so "olbar" finds "Ølbaren".
const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ø/g, 'o')
    .replace(/æ/g, 'ae');

// Cheapest active beer per bar.
export function cheapestBeerByBar(barBeers: BarBeer[]): Map<string, number> {
  const cheapest = new Map<string, number>();
  for (const [barId, { min }] of priceRangeByBar(barBeers)) cheapest.set(barId, min);
  return cheapest;
}

// Cheapest and most expensive active beer per bar; bars without active beers are left out.
export function priceRangeByBar(barBeers: BarBeer[]): Map<string, { min: number; max: number }> {
  const ranges = new Map<string, { min: number; max: number }>();
  for (const barBeer of barBeers) {
    if (!barBeer.bar_beer_is_active) continue;
    const price = Number(barBeer.bar_beer_price);
    const range = ranges.get(barBeer.bar.bar_id);
    ranges.set(barBeer.bar.bar_id, {
      min: range ? Math.min(range.min, price) : price,
      max: range ? Math.max(range.max, price) : price,
    });
  }
  return ranges;
}

export function formatPriceRange({ min, max }: { min: number; max: number }) {
  return min === max ? `${min} kr` : `${min}–${max} kr`;
}

// A bar matches when its name or address contains the query, it has at least one beer at or
// under the price limit, and, for each filter group, it has at least one of the selected options.
// Groups are combined with AND.
export function filterBars(bars: Bar[], filters: BarFilters, cheapestByBar: Map<string, number>): Bar[] {
  const query = normalize(filters.query.trim());

  return bars.filter((bar) => {
    if (query && !normalize(`${bar.bar_name} ${bar.bar_address}`).includes(query)) return false;
    if (filters.maxPrice !== null) {
      const cheapest = cheapestByBar.get(bar.bar_id);
      if (cheapest === undefined || cheapest > filters.maxPrice) return false;
    }
    if (
      filters.atmosphereIds.length &&
      !bar.atmospheres.some((atmosphere) => filters.atmosphereIds.includes(atmosphere.atmosphere_id))
    ) {
      return false;
    }
    if (
      filters.characteristicIds.length &&
      !bar.characteristics.some((characteristic) => filters.characteristicIds.includes(characteristic.characteristic_id))
    ) {
      return false;
    }
    return true;
  });
}
