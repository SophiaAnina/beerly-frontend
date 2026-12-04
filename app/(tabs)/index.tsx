import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Linking, StyleSheet } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { useFocusEffect, useRouter } from 'expo-router';
import Search from './components/search';
import CurrentLocation from './components/currentLocation';
import { View } from '@/components/Themed';
import BarPopup from '@/components/BarPopup';
import { api, Bar, BarBeer } from '@/lib/api';
import { BarFilters, cheapestBeerByBar, emptyFilters, filterBars, hasActiveFilters } from '@/lib/barSearch';
import { useUserLocation } from '@/lib/useUserLocation';

const SEED_CREATOR = 'seed';
const USER_BAR_PIN_COLOR = '#8E44AD';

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
      api
        .getBars()
        .then(setBars)
        .catch((error) => Alert.alert('Error', error instanceof Error ? error.message : 'Could not load bars'));
      // Only needed for the price filter, so a failure just disables it.
      api.getBarBeers().then(setBarBeers).catch(() => {});
    }, []),
  );

  const cheapestByBar = useMemo(() => cheapestBeerByBar(barBeers), [barBeers]);
  // Round the most expensive beer up to the next 10 so the slider has a clean upper end.
  const priceCeiling = useMemo(
    () => Math.max(10, Math.ceil(Math.max(0, ...cheapestByBar.values()) / 10) * 10),
    [cheapestByBar],
  );

  const filtering = hasActiveFilters(filters);
  const visibleBars = useMemo(() => filterBars(bars, filters, cheapestByBar), [bars, filters, cheapestByBar]);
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
        priceCeiling={priceCeiling}
        onSelectBar={(bar) => {
          const latitude = parseFloat(bar.bar_latitude);
          const longitude = parseFloat(bar.bar_longitude);
          if (Number.isNaN(latitude) || Number.isNaN(longitude)) return;
          mapRef.current?.animateToRegion({ latitude, longitude, latitudeDelta: 0.005, longitudeDelta: 0.005 });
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

          return (
            <Marker
              key={bar.bar_id}
              coordinate={{ latitude, longitude }}
              pinColor={bar.created_by === SEED_CREATOR ? undefined : USER_BAR_PIN_COLOR}
              onPress={() => setSelectedBar(bar)}
            />
          );
        })}
      </MapView>
      {selectedBar && (
        <BarPopup
          key={selectedBar.bar_id}
          bar={selectedBar}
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
