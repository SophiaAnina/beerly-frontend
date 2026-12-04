import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Marker } from 'react-native-maps';

type Props = {
  coordinate: { latitude: number; longitude: number };
  color: string;
  // Price range shown above the pin, e.g. "45–95 kr". Omitted for bars without prices.
  label?: string;
  onPress: () => void;
};

// Map pin with its price range always visible. A custom marker view replaces the native pin, so
// the pin shape is drawn here.
export default function PriceMarker({ coordinate, color, label, onPress }: Props) {
  // Marker views are snapshotted to a bitmap; keep tracking only long enough to capture the first
  // render. Callers give the marker a key containing the label so changes remount it.
  const [tracking, setTracking] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setTracking(false), 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Marker coordinate={coordinate} anchor={{ x: 0.5, y: 1 }} tracksViewChanges={tracking} onPress={onPress}>
      <View style={styles.container}>
        {label ? (
          <View style={styles.label}>
            <Text style={styles.labelText}>{label}</Text>
          </View>
        ) : null}
        <View style={[styles.pin, { backgroundColor: color }]}>
          <View style={styles.pinHole} />
        </View>
      </View>
    </Marker>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', paddingBottom: 6 },
  label: {
    backgroundColor: 'white',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#596CFF',
    paddingVertical: 2,
    paddingHorizontal: 8,
    marginBottom: 4,
  },
  labelText: { color: '#596CFF', fontSize: 11, fontWeight: '700' },
  // A circle with one sharp corner, rotated so the point faces down.
  pin: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderBottomRightRadius: 0,
    transform: [{ rotate: '45deg' }],
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinHole: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'white' },
});
