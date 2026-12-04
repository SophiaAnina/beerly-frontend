import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Platform } from 'react-native';
import * as Location from 'expo-location';

export type Coords = { latitude: number; longitude: number };
export type LocationStatus = 'checking' | 'granted' | 'denied';

const PROMPTED_KEY = 'location_prompt_shown';

// Tracks the user's position while the permission is granted. The permission is asked for once on
// first use and again whenever the user taps the map's location button.
export function useUserLocation() {
  const [status, setStatus] = useState<LocationStatus>('checking');
  const [canAskAgain, setCanAskAgain] = useState(true);
  const [coords, setCoords] = useState<Coords | null>(null);
  const subscription = useRef<Location.LocationSubscription | null>(null);
  const mounted = useRef(true);

  const startWatching = useCallback(async () => {
    if (subscription.current) return;
    const watcher = await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.Balanced, distanceInterval: 10 },
      ({ coords: { latitude, longitude } }) => setCoords({ latitude, longitude }),
    );
    if (mounted.current && !subscription.current) subscription.current = watcher;
    else watcher.remove();
  }, []);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (!mounted.current) return permission.granted;
    setCanAskAgain(permission.canAskAgain);
    setStatus(permission.granted ? 'granted' : 'denied');
    if (permission.granted) await startWatching();
    return permission.granted;
  }, [startWatching]);

  // The first time the app is used, ask whether it may track the user's location. Asked only once,
  // so declining doesn't lead to a prompt on every launch; the map's location button asks again.
  const askOnFirstUse = useCallback(async () => {
    if (await AsyncStorage.getItem(PROMPTED_KEY)) return;
    await AsyncStorage.setItem(PROMPTED_KEY, 'true');

    // Alert.alert does nothing on web, where the browser shows its own permission prompt.
    if (Platform.OS === 'web') {
      await requestPermission();
      return;
    }
    Alert.alert(
      'Allow location tracking?',
      'Beerly uses your location to show where you are on the map and to help you find bars nearby.',
      [
        { text: 'Not now', style: 'cancel' },
        { text: 'Allow', onPress: () => void requestPermission() },
      ],
    );
  }, [requestPermission]);

  useEffect(() => {
    mounted.current = true;
    Location.getForegroundPermissionsAsync()
      .then(async (permission) => {
        if (!mounted.current) return;
        setCanAskAgain(permission.canAskAgain);
        setStatus(permission.granted ? 'granted' : 'denied');
        if (permission.granted) await startWatching();
        else if (permission.canAskAgain) await askOnFirstUse();
      })
      .catch(() => mounted.current && setStatus('denied'));

    return () => {
      mounted.current = false;
      subscription.current?.remove();
      subscription.current = null;
    };
  }, [startWatching, askOnFirstUse]);

  // Asks for permission if needed and resolves with the current position, or null if unavailable.
  const locate = useCallback(async (): Promise<Coords | null> => {
    try {
      if (status !== 'granted' && !(await requestPermission())) return null;
      if (coords) return coords;

      const { coords: fix } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const position = { latitude: fix.latitude, longitude: fix.longitude };
      setCoords(position);
      return position;
    } catch {
      return null;
    }
  }, [status, coords, requestPermission]);

  return { status, canAskAgain, coords, locate };
}
