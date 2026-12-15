import { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { api, Bar, BarBeer, BarReviewForBar } from '@/lib/api';

const RECENT_COMMENTS = 3;

type Props = {
  bar: Bar;
  // Beers currently served at this bar, from GET /bar-beers.
  beers?: BarBeer[];
  onClose: () => void;
  onReview: (bar: Bar) => void;
};

// Render with key={bar.bar_id} so each pin gets a fresh load.
export default function BarPopup({ bar, beers = [], onClose, onReview }: Props) {
  const [reviews, setReviews] = useState<BarReviewForBar[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    // Filter the full list instead of GET /bar-reviews/bar/:id, whose UUID check rejects some seeded bar ids.
    api
      .getAllReviews()
      .then((all) => !cancelled && setReviews(all.filter((r) => r.bar.bar_id === bar.bar_id)))
      .catch((e) => !cancelled && setError(e instanceof Error ? e.message : 'Could not load bar details'));
    return () => {
      cancelled = true;
    };
  }, [bar.bar_id]);

  const loaded = reviews ?? [];
  const average = loaded.length ? loaded.reduce((sum, r) => sum + r.bar_rating, 0) / loaded.length : null;
  const shown = bar;
  const comments = loaded.filter((r) => r.bar_comment).slice(0, RECENT_COMMENTS);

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

        {!reviews && !error && <ActivityIndicator color="#596CFF" style={styles.loader} />}
        {error && <Text style={styles.error}>{error}</Text>}

        {reviews && (
          <ScrollView style={styles.body}>
            <Text style={styles.rating}>
              {average === null
                ? 'No reviews yet'
                : `★ ${average.toFixed(1)} · ${loaded.length} ${loaded.length === 1 ? 'review' : 'reviews'}`}
            </Text>

            <Text style={styles.label}>Characteristics</Text>
            <Chips names={bar.characteristics.map((c) => c.characteristic_name)} empty="None listed for this bar" />

            <Text style={styles.label}>Atmosphere</Text>
            <Chips names={bar.atmospheres.map((a) => a.atmosphere_name)} empty="None listed for this bar" />

            <Text style={styles.label}>Beers</Text>
            {beers.length === 0 && <Text style={styles.muted}>No beers listed for this bar</Text>}
            {beers.map((barBeer) => (
              <View key={barBeer.bar_beer_id} style={styles.beerRow}>
                <View style={styles.headerText}>
                  <Text style={styles.beerName}>{barBeer.beer.beer_name}</Text>
                  <Text style={styles.muted}>
                    {barBeer.beer_serving.beer_serving_name}
                    {barBeer.beer.beer_abv ? ` · ${barBeer.beer.beer_abv}%` : ''}
                  </Text>
                </View>
                <Text style={styles.price}>{barBeer.bar_beer_price} kr</Text>
              </View>
            ))}

            {comments.length > 0 && <Text style={styles.label}>Recent reviews</Text>}
            {comments.map((review) => (
              <View key={review.bar_review_id} style={styles.beerRow}>
                <View style={styles.headerText}>
                  <Text style={styles.stars}>{'★'.repeat(review.bar_rating)}</Text>
                  <Text style={styles.comment}>{review.bar_comment}</Text>
                </View>
              </View>
            ))}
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
  beerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, borderTopWidth: 1, borderTopColor: '#eee' },
  beerName: { fontWeight: '700', color: 'black' },
  price: { fontWeight: '700', color: '#596CFF' },
  stars: { color: '#FFB400' },
  comment: { color: 'black' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderColor: '#596CFF', borderRadius: 20, paddingVertical: 6, paddingHorizontal: 14 },
  chipText: { color: '#596CFF', fontWeight: '600', fontSize: 13 },
  button: { backgroundColor: '#596CFF', paddingVertical: 16, borderRadius: 20, marginTop: 20 },
  buttonText: { textAlign: 'center', color: 'white', fontSize: 14, fontWeight: '700' },
});
