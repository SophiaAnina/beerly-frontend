import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, StyleSheet } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { useFocusEffect, useRouter } from 'expo-router';
import Search from './components/search';
import { Text, View } from '@/components/Themed';
import { api, Bar } from '@/lib/api';
import { BarFilters, emptyFilters, filterBars, hasActiveFilters } from '@/lib/barSearch';

export default function Index() {
  const router = useRouter();
  const mapRef = useRef<MapView>(null);
  const [bars, setBars] = useState<Bar[]>([]);
  const [filters, setFilters] = useState<BarFilters>(emptyFilters);

  // Reload on focus so bars added elsewhere show up without restarting the app.
  useFocusEffect(
    useCallback(() => {
      api
        .getBars()
        .then(setBars)
        .catch((error) => Alert.alert('Error', error instanceof Error ? error.message : 'Could not load bars'));
    }, []),
  );

  const filtering = hasActiveFilters(filters);
  const visibleBars = useMemo(() => filterBars(bars, filters), [bars, filters]);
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
        edgePadding: { top: 200, right: 60, bottom: 60, left: 60 },
        animated: true,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visibleKey, filtering]);

  return (
    <View style={styles.container}>
      <Search onChange={setFilters} />
      {filtering && visibleBars.length === 0 && (
        <View style={styles.noResults}>
          <Text style={styles.noResultsText}>No bars match your search</Text>
        </View>
      )}
      <MapView ref={mapRef} style={styles.map} initialRegion={{
        latitude: 55.6761,
        longitude: 12.5683,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,      
      }}>
        {visibleBars.map((bar) => {
          const latitude = parseFloat(bar.bar_latitude);
          const longitude = parseFloat(bar.bar_longitude);
          if (Number.isNaN(latitude) || Number.isNaN(longitude)) return null;

          const atmospheres = bar.atmospheres.map((a) => a.atmosphere_name).join(', ');
          return (
            <Marker
              key={bar.bar_id}
              coordinate={{ latitude, longitude }}
              title={bar.bar_name}
              description={`${atmospheres ? `${atmospheres} · ` : ''}Tap to review`}
              onCalloutPress={() => router.push({ pathname: '/review', params: { barId: bar.bar_id } })}
            />
          );
        })}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    
  },
  noResults: {
    position: 'absolute',
    zIndex: 90,
    top: 130,
    alignSelf: 'center',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    backgroundColor: 'white',
  },
  noResultsText: { color: 'black', fontWeight: '600' },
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
