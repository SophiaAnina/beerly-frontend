import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Marker } from 'react-native-maps';

type Props = {
  title: string;
  coordinate: { latitude: number; longitude: number };
  // Shown inside the pin, e.g. "35 kr"
  label: string;
  description?: string;
};

export default function PriceMarker({ title, coordinate, label, description }: Props) {
  // Custom marker views are rasterized on Android, so keep tracking on only until the label is drawn
  const [tracking, setTracking] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setTracking(false), 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Marker
      title={title}
      description={description}
      coordinate={coordinate}
      anchor={{ x: 0.5, y: 1 }}
      tracksViewChanges={tracking}
    >
      <View style={styles.wrapper}>
        <View style={styles.bubble}>
          <Text style={styles.label}>{label}</Text>
        </View>
        <View style={styles.tip} />
      </View>
    </Marker>
  );
}

const styles = StyleSheet.create({
  // Padding leaves room for the shadow so it isn't clipped when the marker is rasterized
  wrapper: { alignItems: 'center', padding: 6 },
  bubble: {
    backgroundColor: '#596CFF',
    borderRadius: 18,
    paddingVertical: 7,
    paddingHorizontal: 14,
    minWidth: 44,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  label: { color: 'white', fontSize: 14, fontWeight: '800' },
  tip: {
    width: 0,
    height: 0,
    marginTop: -1,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#596CFF',
  },
});
