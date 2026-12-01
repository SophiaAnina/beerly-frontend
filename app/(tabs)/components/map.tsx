import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import MapView, { Marker, Region } from 'react-native-maps';
import * as Location from "expo-location"

import { Text, View } from '@/components/Themed';
import { Bar, fetchBars } from '@/api/places';


// Google Maps styling: white land, grey roads/labels, light grey water, no POI clutter.
const GREY_MAP_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
  { elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#757575' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#ffffff' }] },
  { featureType: 'administrative', elementType: 'geometry.stroke', stylers: [{ color: '#d0d0d0' }] },
  { featureType: 'landscape', elementType: 'geometry', stylers: [{ color: '#f5f5f5' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#e0e0e0' }] },
  { featureType: 'road.arterial', elementType: 'geometry', stylers: [{ color: '#d6d6d6' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#c4c4c4' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#cfcfcf' }] },
];

const DEFAULT_REGION: Region = {
  latitude: 55.6761,
  longitude: 12.5683,
  latitudeDelta: 0.0922,
  longitudeDelta: 0.0421,
};

async function getInitialRegion(): Promise<Region> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return DEFAULT_REGION;

    const loc =
      (await Location.getLastKnownPositionAsync()) ?? (await Location.getCurrentPositionAsync({}));
    return {
      ...DEFAULT_REGION,
      latitude: loc.coords.latitude,
      longitude: loc.coords.longitude,
    };
  } catch {
    return DEFAULT_REGION;
  }
}

export default function Map() {
  const [initialRegion, setInitialRegion] = useState<Region | null>(null);
  const [bars, setBars] = useState<Bar[]>([]);
  const abortRef = useRef<AbortController | null>(null);

  const loadBars = useCallback(async (region: Region) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const found = await fetchBars(
        {
          minLongitude: region.longitude - region.longitudeDelta / 2,
          minLatitude: region.latitude - region.latitudeDelta / 2,
          maxLongitude: region.longitude + region.longitudeDelta / 2,
          maxLatitude: region.latitude + region.latitudeDelta / 2,
        },
        controller.signal,
      );
      if (!controller.signal.aborted) setBars(found);
    } catch (e) {
      if (!controller.signal.aborted) console.warn('Failed to load bars', e);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    getInitialRegion().then((region) => {
      if (cancelled) return;
      setInitialRegion(region);
      loadBars(region);
    });
    return () => {
      cancelled = true;
      abortRef.current?.abort();
    };
  }, [loadBars]);

  return (
    <View style={styles.container}>
      {initialRegion && (
        <MapView
          style={styles.map}
          initialRegion={initialRegion}
          showsUserLocation
          onRegionChangeComplete={loadBars}
          mapType='standard'
        //   customMapStyle={GREY_MAP_STYLE}
        >
          {bars.map((bar) => (
            <Marker
              key={bar.id}
              coordinate={{ latitude: bar.latitude, longitude: bar.longitude }}
              title={bar.name}
              pinColor='#006FFD'
            />
          ))}
        </MapView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
   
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
