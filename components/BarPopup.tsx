import { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { api, Bar, BarReviewForBar } from '@/lib/api';

type Props = {
  bar: Bar;
  onClose: () => void;
  onReview: (bar: Bar) => void;
};

type Details = { bar: Bar; reviews: BarReviewForBar[] };

// Render with key={bar.bar_id} so each pin gets a fresh load.
export default function BarPopup({ bar, onClose, onReview }: Props) {
  const [details, setDetails] = useState<Details | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([api.getBar(bar.bar_id), api.getReviewsForBar(bar.bar_id)])
      .then(([loadedBar, reviews]) => !cancelled && setDetails({ bar: loadedBar, reviews }))
      .catch((e) => !cancelled && setError(e instanceof Error ? e.message : 'Could not load bar details'));
    return () => {
      cancelled = true;
    };
  }, [bar.bar_id]);

  const reviews = details?.reviews ?? [];
  const average = reviews.length ? reviews.reduce((sum, r) => sum + r.bar_rating, 0) / reviews.length : null;
  const shown = details?.bar ?? bar;

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <View style={styles.sheet}>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.title}>{shown.bar_name}</Text>
            <Text style={styles.address}>{shown.bar_address}</Text>
          </View>
          <TouchableOpacity onPress={onClose} accessibilityLabel="Close" hitSlop={12}>
            <Text style={styles.close}>✕</Text>
          </TouchableOpacity>
        </View>

        {!details && !error && <ActivityIndicator color="#596CFF" style={styles.loader} />}
        {error && <Text style={styles.error}>{error}</Text>}

        {details && (
          <ScrollView style={styles.body}>
            <Text style={styles.rating}>
              {average === null
                ? 'No reviews yet'
                : `★ ${average.toFixed(1)} · ${reviews.length} ${reviews.length === 1 ? 'review' : 'reviews'}`}
            </Text>

            <Text style={styles.label}>Characteristics</Text>
            <Chips names={details.bar.characteristics.map((c) => c.characteristic_name)} empty="None listed for this bar" />

            <Text style={styles.label}>Atmosphere</Text>
            <Chips names={details.bar.atmospheres.map((a) => a.atmosphere_name)} empty="None listed for this bar" />
          </ScrollView>
        )}

        <TouchableOpacity style={styles.button} onPress={() => onReview(shown)}>
          <Text style={styles.buttonText}>Write a review</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

function Chips({ names, empty }: { names: string[]; empty?: string }) {
  if (names.length === 0) return empty ? <Text style={styles.muted}>{empty}</Text> : null;
  return (
    <View style={styles.chips}>
      {names.map((name) => (
        <View key={name} style={styles.chip}>
          <Text style={styles.chipText}>{name}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.35)' },
  sheet: {
    backgroundColor: 'white',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 40,
    maxHeight: '70%',
  },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  headerText: { flex: 1 },
  title: { fontSize: 24, fontWeight: 'bold', color: 'black' },
  address: { color: 'grey', marginTop: 2 },
  close: { fontSize: 20, color: 'grey' },
  loader: { marginVertical: 30 },
  error: { color: 'red', marginVertical: 20 },
  body: { marginTop: 10 },
  rating: { color: '#FFB400', fontWeight: '700', fontSize: 16 },
  label: { fontWeight: 'bold', color: 'black', marginTop: 16, marginBottom: 8 },
  muted: { color: 'grey' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderColor: '#596CFF', borderRadius: 20, paddingVertical: 6, paddingHorizontal: 14 },
  chipText: { color: '#596CFF', fontWeight: '600', fontSize: 13 },
  button: { backgroundColor: '#596CFF', paddingVertical: 16, borderRadius: 20, marginTop: 20 },
  buttonText: { textAlign: 'center', color: 'white', fontSize: 14, fontWeight: '700' },
});
