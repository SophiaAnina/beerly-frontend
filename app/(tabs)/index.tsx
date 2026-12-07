import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Linking, StyleSheet } from 'react-native';
import MapView from 'react-native-maps';
import { useFocusEffect, useRouter } from 'expo-router';
import Search from './components/search';
import CurrentLocation from './components/currentLocation';
import { View } from '@/components/Themed';
import BarPopup from '@/components/BarPopup';
import PriceMarker from '@/components/PriceMarker';
import { api, Bar, BarBeer } from '@/lib/api';
import {
  BarFilters,
  beerTypesByBar,
  cheapestBeerByBar,
  emptyFilters,
  filterBars,
  formatPriceRange,
  hasActiveFilters,
  priceRangeByBar,
} from '@/lib/barSearch';
import { useUserLocation } from '@/lib/useUserLocation';

const SEED_CREATOR = 'seed';
const SEED_BAR_PIN_COLOR = '#E5484D';
const USER_BAR_PIN_COLOR = '#596CFF';

export default function Index() {
  const router = useRouter();
  const mapRef = useRef<MapView>(null);
  const { status: locationStatus, canAskAgain, locate } = useUserLocation();
  const [bars, setBars] = useState<Bar[]>([]);
  const [barBeers, setBarBeers] = useState<BarBeer[]>([]);
  const [filters, setFilters] = useState<BarFilters>(emptyFilters);
  const [selectedBar, setSelectedBar] = useState<Bar | null>(null);

  const handleLocate = async () => {
    const position = await locate();
    if (position) {
      mapRef.current?.animateToRegion({ ...position, latitudeDelta: 0.01, longitudeDelta: 0.01 });
    } else if (locationStatus !== 'granted' && !canAskAgain) {
      Alert.alert('Location is off', 'Allow location access in your settings to see where you are on the map.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Open settings', onPress: () => Linking.openSettings() },
      ]);
    } else {
      Alert.alert('Location unavailable', "We couldn't find your position. Check that location services are on.");
    }
  };

  // Reload on focus so bars added elsewhere show up without restarting the app.
  useFocusEffect(
    useCallback(() => {
      (async () => {
        try {
          setBars(await api.getBars());
        } catch (error) {
          Alert.alert('Error', error instanceof Error ? error.message : 'Could not load bars');
        }
        // Only needed for prices and the price filter, so a failure just hides them.
        setBarBeers(await api.getBarBeers().catch(() => []));
      })();
    }, []),
  );

  const cheapestByBar = useMemo(() => cheapestBeerByBar(barBeers), [barBeers]);
  const priceRanges = useMemo(() => priceRangeByBar(barBeers), [barBeers]);
  // Round the most expensive beer up to the next 10 so the slider has a clean upper end.
  const priceCeiling = useMemo(
    () => Math.max(10, Math.ceil(Math.max(0, ...cheapestByBar.values()) / 10) * 10),
    [cheapestByBar],
  );

  const filtering = hasActiveFilters(filters);
  const beerTypes = useMemo(() => beerTypesByBar(barBeers), [barBeers]);
  const visibleBars = useMemo(
    () => filterBars(bars, filters, cheapestByBar, beerTypes),
    [bars, filters, cheapestByBar, beerTypes],
  );
  const visibleKey = visibleBars.map((bar) => bar.bar_id).join(',');

  // Move the map to the matching bars whenever the search results change.
  useEffect(() => {
    if (!filtering) return;
    const coordinates = visibleBars
      .map((bar) => ({ latitude: parseFloat(bar.bar_latitude), longitude: parseFloat(bar.bar_longitude) }))
      .filter((c) => !Number.isNaN(c.latitude) && !Number.isNaN(c.longitude));
    if (coordinates.length === 0) return;

    if (coordinates.length === 1) {
      mapRef.current?.animateToRegion({ ...coordinates[0], latitudeDelta: 0.01, longitudeDelta: 0.01 });
    } else {
      mapRef.current?.fitToCoordinates(coordinates, {
        edgePadding: { top: 420, right: 60, bottom: 60, left: 60 },
        animated: true,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visibleKey, filtering]);

  return (
    <View style={styles.container}>
      <Search
        onChange={setFilters}
        results={visibleBars}
        barBeers={barBeers}
        priceCeiling={priceCeiling}
        onSelectBar={(bar) => {
          const latitude = parseFloat(bar.bar_latitude);
          const longitude = parseFloat(bar.bar_longitude);
          if (Number.isNaN(latitude) || Number.isNaN(longitude)) return;
          mapRef.current?.animateToRegion({ latitude, longitude, latitudeDelta: 0.005, longitudeDelta: 0.005 });
          setSelectedBar(bar);
        }}
        onReviewBar={(bar) => router.push({ pathname: '/review', params: { barId: bar.bar_id } })}
      />
      <MapView
        ref={mapRef}
        style={styles.map}
        showsUserLocation={locationStatus === 'granted'}
        showsMyLocationButton={false}
        initialRegion={{
        latitude: 55.6761,
        longitude: 12.5683,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,      
      }}>
        {visibleBars.map((bar) => {
          const latitude = parseFloat(bar.bar_latitude);
          const longitude = parseFloat(bar.bar_longitude);
          if (Number.isNaN(latitude) || Number.isNaN(longitude)) return null;

          const range = priceRanges.get(bar.bar_id);
          const label = range ? formatPriceRange(range) : undefined;
          const color = bar.created_by === SEED_CREATOR ? SEED_BAR_PIN_COLOR : USER_BAR_PIN_COLOR;
          return (
            <PriceMarker
              key={`${bar.bar_id}:${label}:${color}`}
              coordinate={{ latitude, longitude }}
              color={color}
              label={label}
              onPress={() => setSelectedBar(bar)}
            />
          );
        })}
      </MapView>
      {selectedBar && (
        <BarPopup
          key={selectedBar.bar_id}
          bar={selectedBar}
          beers={barBeers.filter((b) => b.bar.bar_id === selectedBar.bar_id && b.bar_beer_is_active)}
          onClose={() => setSelectedBar(null)}
          onReview={(bar) => {
            setSelectedBar(null);
            router.push({ pathname: '/review', params: { barId: bar.bar_id } });
          }}
        />
      )}
      <CurrentLocation status={locationStatus} onPress={handleLocate} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1,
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
