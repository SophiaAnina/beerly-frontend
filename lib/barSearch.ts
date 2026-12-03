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
  for (const barBeer of barBeers) {
    if (!barBeer.bar_beer_is_active) continue;
    const price = Number(barBeer.bar_beer_price);
    const current = cheapest.get(barBeer.bar.bar_id);
    if (current === undefined || price < current) cheapest.set(barBeer.bar.bar_id, price);
  }
  return cheapest;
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
