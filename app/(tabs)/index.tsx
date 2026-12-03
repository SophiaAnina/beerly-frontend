import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, StyleSheet } from 'react-native';
import { useFocusEffect } from 'expo-router';
import MapView from 'react-native-maps';
import PriceMarker from '@/components/PriceMarker';
import * as Location from 'expo-location';
import Search from './components/search';
import SearchResults from './components/searchResults';
import FilterModal from './components/filterModal';
import CurrentLocation from './components/currentLocation';
import { View } from '@/components/Themed';
import { Bar, fetchBarsNear } from '@/services/places';
import { Option, fetchFilterOptions } from '@/services/reviews';
import {
  BackendBar,
  SearchFilters,
  SearchResult,
  fetchBackendBars,
  formatPriceRange,
  hasActiveSearch,
  searchBars,
} from '@/services/bars';

const NO_FILTERS: SearchFilters = { query: '', atmosphereIds: [], beerTypeIds: [], maxPrice: null };
const SEARCH_DEBOUNCE_MS = 300;

export default function Index() {
  const mapRef = useRef<MapView>(null);
  const [placesBars, setPlacesBars] = useState<Bar[]>([]);
  const [backendBars, setBackendBars] = useState<BackendBar[]>([]);

  const [filters, setFilters] = useState<SearchFilters>(NO_FILTERS);
  const [filterOptions, setFilterOptions] = useState<{ atmospheres: Option[]; beerTypes: Option[] }>({
    atmospheres: [],
    beerTypes: [],
  });
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [resultsOpen, setResultsOpen] = useState(false);
  const [locating, setLocating] = useState(false);
  const searchActive = hasActiveSearch(filters);
  const activeFilterCount =
    (filters.atmosphereIds.length ? 1 : 0) + (filters.beerTypeIds.length ? 1 : 0) + (filters.maxPrice !== null ? 1 : 0);

  useEffect(() => {
    fetchFilterOptions()
      .then(setFilterOptions)
      .catch((error) => console.warn('Could not load filter options', error));
  }, []);

  const updateFilters = (next: SearchFilters) => {
    const active = hasActiveSearch(next);
    setFilters(next);
    setSearching(active);
    setResultsOpen(active);
  };

  useEffect(() => {
    if (!searchActive) return;

    const controller = new AbortController();
    const timer = setTimeout(() => {
      searchBars(filters, controller.signal)
        .then((found) => {
          setResults(found);
          setSearching(false);
          if (found.length) {
            mapRef.current?.fitToCoordinates(found, {
              edgePadding: { top: 300, right: 60, bottom: 100, left: 60 },
              animated: true,
            });
          }
        })
        .catch((error) => {
          if (error?.name === 'AbortError') return;
          setSearching(false);
          console.warn('Search failed', error);
        });
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [filters, searchActive]);

  const selectResult = (bar: SearchResult) => {
    setResultsOpen(false);
    mapRef.current?.animateToRegion({
      latitude: bar.latitude,
      longitude: bar.longitude,
      latitudeDelta: 0.005,
      longitudeDelta: 0.005,
    });
  };

  const centerOnUser = async () => {
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Location needed', 'Allow location access to center the map on you.');
        return;
      }
      const { coords } = await Location.getCurrentPositionAsync({});
      mapRef.current?.animateToRegion({
        latitude: coords.latitude,
        longitude: coords.longitude,
        latitudeDelta: 0.02,
        longitudeDelta: 0.01,
      });
    } catch {
      Alert.alert('Error', 'Could not get your current location.');
    } finally {
      setLocating(false);
    }
  };

  // Reload when the tab regains focus so bars added or priced on the review screen show up
  useFocusEffect(
    useCallback(() => {
      const controller = new AbortController();
      fetchBackendBars(controller.signal)
        .then(setBackendBars)
        .catch((error) => {
          if (error?.name !== 'AbortError') console.warn('Could not load bars', error);
        });
      return () => controller.abort();
    }, []),
  );

  useEffect(() => {
    const controller = new AbortController();
    const onError = (error: any) => {
      if (error?.name !== 'AbortError') console.warn('Could not load bars', error);
    };

    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;

      const { coords } = await Location.getCurrentPositionAsync({});
      const center = { latitude: coords.latitude, longitude: coords.longitude };
      mapRef.current?.animateToRegion({ ...center, latitudeDelta: 0.02, longitudeDelta: 0.01 });

      setPlacesBars(await fetchBarsNear(center, 0.02, controller.signal));
    })().catch(onError);

    return () => controller.abort();
  }, []);

  // Bars known to the backend carry prices, so they replace the same-named places.pub pins
  const otherBars = useMemo(() => {
    const known = new Set(backendBars.map((bar) => bar.name.toLowerCase()));
    return placesBars.filter((bar) => !known.has(bar.name.toLowerCase()));
  }, [backendBars, placesBars]);

  // While searching, only the matching bars are pinned
  const pinnedBars: BackendBar[] = searchActive ? results : backendBars;

  return (
    <View style={styles.container}>
      <Search
        query={filters.query}
        onQueryChange={(query) => updateFilters({ ...filters, query })}
        onOpenFilters={() => setFiltersOpen(true)}
        activeFilters={activeFilterCount}
      />
      {searchActive && resultsOpen && <SearchResults results={results} loading={searching} onSelect={selectResult} />}
      <FilterModal
        visible={filtersOpen}
        filters={filters}
        atmospheres={filterOptions.atmospheres}
        beerTypes={filterOptions.beerTypes}
        onApply={updateFilters}
        onClose={() => setFiltersOpen(false)}
      />
      <MapView
        ref={mapRef}
        style={styles.map}
        showsUserLocation
        initialRegion={{
          latitude: 55.6761,
          longitude: 12.5683,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        }}
      >
        {pinnedBars.map((bar) => {
          // The pin shows the cheapest beer; tapping it reveals the full range
          const label = bar.minBeerPrice === null ? '' : `${bar.minBeerPrice} kr`;
          return (
            <PriceMarker
              key={`${bar.id}-${label}`}
              title={bar.name}
              label={label}
              description={formatPriceRange(bar.minBeerPrice, bar.maxBeerPrice) ?? 'Price unknown'}
              coordinate={{ latitude: bar.latitude, longitude: bar.longitude }}
            />
          );
        })}
        {!searchActive && otherBars.map((bar) => (
          <PriceMarker
            key={bar.id}
            title={bar.name}
            label={`${bar.minBeerPrice} kr`}
            description={formatPriceRange(bar.minBeerPrice, bar.maxBeerPrice)}
            coordinate={{ latitude: bar.latitude, longitude: bar.longitude }}
          />
        ))}
      </MapView>
      <CurrentLocation onPress={centerOnUser} loading={locating} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    
  },
   search:{
    
   },
    map: {
    width: '100%',
    height: '100%',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  separator: {
    marginVertical: 30,
    height: 1,
    width: '80%',
  },
});
