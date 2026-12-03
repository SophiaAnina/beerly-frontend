import { Bar } from './api';

export type BarFilters = {
  query: string;
  atmosphereIds: string[];
  characteristicIds: string[];
};

export const emptyFilters: BarFilters = { query: '', atmosphereIds: [], characteristicIds: [] };

export const hasActiveFilters = (filters: BarFilters) =>
  filters.query.trim() !== '' || filters.atmosphereIds.length > 0 || filters.characteristicIds.length > 0;

// Case- and accent-insensitive so "olbaren" finds "Ølbaren".
const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ø/g, 'o')
    .replace(/æ/g, 'ae');

// A bar matches when its name contains the query and, for each filter group, it has at least
// one of the selected options. Groups are combined with AND.
export function filterBars(bars: Bar[], filters: BarFilters): Bar[] {
  const query = normalize(filters.query.trim());

  return bars.filter((bar) => {
    if (query && !normalize(bar.bar_name).includes(query)) return false;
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
