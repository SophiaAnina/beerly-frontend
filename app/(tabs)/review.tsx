import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';

import { Text, View } from '@/components/Themed';
import { useAuth } from '@/context/auth';
import { api, ApiError, Atmosphere, Bar, Characteristic } from '@/lib/api';
import { addMyReviewId } from '@/lib/myReviews';

const MAX_COMMENT_LENGTH = 200;
const VISIBLE_BARS = 6;

export default function Review() {
  const { token, signOut } = useAuth();
  const router = useRouter();
  const { barId: barIdParam } = useLocalSearchParams<{ barId?: string }>();

  const [bars, setBars] = useState<Bar[]>([]);
  const [atmospheres, setAtmospheres] = useState<Atmosphere[]>([]);
  const [characteristics, setCharacteristics] = useState<Characteristic[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [barId, setBarId] = useState<string | null>(null);
  const [barFilter, setBarFilter] = useState('');
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [atmosphereIds, setAtmosphereIds] = useState<string[]>([]);
  const [characteristicIds, setCharacteristicIds] = useState<string[]>([]);

  useFocusEffect(
    useCallback(() => {
      Promise.all([api.getBars(), api.getAtmospheres(), api.getCharacteristics()])
        .then(([loadedBars, loadedAtmospheres, loadedCharacteristics]) => {
          setBars(loadedBars);
          setAtmospheres(loadedAtmospheres);
          setCharacteristics(loadedCharacteristics);
        })
        .catch((error) => Alert.alert('Error', error instanceof Error ? error.message : 'Could not load bars'))
        .finally(() => setLoading(false));
    }, []),
  );

  // A bar chosen from the map's callout arrives as a route param.
  const [lastBarIdParam, setLastBarIdParam] = useState(barIdParam);
  if (barIdParam !== lastBarIdParam) {
    setLastBarIdParam(barIdParam);
    if (barIdParam) setBarId(barIdParam);
  }

  const selectedBar = bars.find((bar) => bar.bar_id === barId);

  const visibleBars = useMemo(() => {
    const term = barFilter.trim().toLowerCase();
    const matches = bars.filter((bar) => `${bar.bar_name} ${bar.bar_address}`.toLowerCase().includes(term));
    const shown = matches.slice(0, VISIBLE_BARS);
    return selectedBar && !shown.includes(selectedBar) ? [selectedBar, ...shown.slice(0, VISIBLE_BARS - 1)] : shown;
  }, [bars, barFilter, selectedBar]);

  const toggle = (ids: string[], id: string) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);

  const resetForm = () => {
    setBarId(null);
    setBarFilter('');
    setRating(0);
    setComment('');
    setAtmosphereIds([]);
    setCharacteristicIds([]);
    router.setParams({ barId: undefined });
  };

  const handleSubmit = async () => {
    if (!barId) return Alert.alert('Missing bar', 'Choose the bar you want to review.');
    if (rating < 1) return Alert.alert('Missing rating', 'Give the bar a rating from 1 to 5.');
    if (!token) return;

    setSubmitting(true);
    try {
      // The backend takes the author from the request body rather than from the token.
      const userId = await api.getMyUserId(token);
      const trimmedComment = comment.trim();
      const review = await api.createReview({
        user_id: userId,
        bar_id: barId,
        bar_rating: rating,
        ...(trimmedComment ? { bar_comment: trimmedComment } : {}),
        atmosphere_ids: atmosphereIds,
        characteristic_ids: characteristicIds,
      });
      await addMyReviewId(userId, review.bar_review_id);

      resetForm();
      router.push('/profile/my-reviews');
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        await signOut();
        return;
      }
      Alert.alert('Error', error instanceof Error ? error.message : 'Could not submit review');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator color="#596CFF" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.subtitle}>NEW REVIEW</Text>
      <Text style={styles.title}>Review a bar</Text>
      <Text style={styles.description}>Pick a bar, rate it and tell others what it&apos;s like</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Bar</Text>
        <TextInput
          style={styles.input}
          placeholder="Search bars"
          placeholderTextColor="#596CFF80"
          value={barFilter}
          onChangeText={setBarFilter}
          autoCorrect={false}
        />
        {visibleBars.map((bar) => (
          <TouchableOpacity
            key={bar.bar_id}
            style={[styles.barRow, bar.bar_id === barId && styles.barRowSelected]}
            onPress={() => setBarId(bar.bar_id)}>
            <Text style={[styles.barName, bar.bar_id === barId && styles.selectedText]}>{bar.bar_name}</Text>
            <Text style={[styles.barAddress, bar.bar_id === barId && styles.selectedText]}>{bar.bar_address}</Text>
          </TouchableOpacity>
        ))}
        {visibleBars.length === 0 && <Text style={styles.muted}>No bars found</Text>}

        <Text style={styles.label}>Rating</Text>
        <View style={styles.stars}>
          {[1, 2, 3, 4, 5].map((value) => (
            <TouchableOpacity key={value} onPress={() => setRating(value)} accessibilityLabel={`${value} stars`}>
              <Text style={[styles.star, value <= rating && styles.starActive]}>★</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Comment</Text>
        <TextInput
          style={[styles.input, styles.commentInput]}
          placeholder="What did you think? (optional)"
          placeholderTextColor="#596CFF80"
          value={comment}
          onChangeText={setComment}
          maxLength={MAX_COMMENT_LENGTH}
          multiline
        />
        <Text style={styles.counter}>
          {comment.length}/{MAX_COMMENT_LENGTH}
        </Text>

        <Text style={styles.label}>Atmosphere</Text>
        <View style={styles.chips}>
          {atmospheres.map((atmosphere) => {
            const selected = atmosphereIds.includes(atmosphere.atmosphere_id);
            return (
              <TouchableOpacity
                key={atmosphere.atmosphere_id}
                style={[styles.chip, selected && styles.chipSelected]}
                onPress={() => setAtmosphereIds((ids) => toggle(ids, atmosphere.atmosphere_id))}>
                <Text style={[styles.chipText, selected && styles.selectedText]}>{atmosphere.atmosphere_name}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.label}>Characteristics</Text>
        <View style={styles.chips}>
          {characteristics.map((characteristic) => {
            const selected = characteristicIds.includes(characteristic.characteristic_id);
            return (
              <TouchableOpacity
                key={characteristic.characteristic_id}
                style={[styles.chip, selected && styles.chipSelected]}
                onPress={() => setCharacteristicIds((ids) => toggle(ids, characteristic.characteristic_id))}>
                <Text style={[styles.chipText, selected && styles.selectedText]}>
                  {characteristic.characteristic_name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity
          onPress={handleSubmit}
          disabled={submitting}
          style={[styles.button, submitting && styles.buttonDisabled]}>
          {submitting ? <ActivityIndicator color="white" /> : <Text style={styles.buttonText}>Submit review</Text>}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ddd' },
  center: { justifyContent: 'center', alignItems: 'center' },
  content: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 40 },
  title: { fontSize: 40, fontWeight: 'bold', color: 'black', backgroundColor: 'transparent' },
  subtitle: { fontSize: 14, color: '#596CFF', backgroundColor: 'transparent' },
  description: { fontSize: 14, color: 'grey', marginBottom: 20, backgroundColor: 'transparent' },
  card: { backgroundColor: 'white', borderRadius: 20, padding: 20 },
  label: { fontWeight: 'bold', color: 'black', marginTop: 15, marginBottom: 5 },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    backgroundColor: '#f9f9f9',
    fontSize: 14,
    paddingHorizontal: 15,
    paddingVertical: 10,
    color: 'black',
  },
  commentInput: { minHeight: 80, textAlignVertical: 'top' },
  counter: { alignSelf: 'flex-end', color: 'grey', fontSize: 12, marginTop: 4 },
  muted: { color: 'grey', marginTop: 10 },
  barRow: { borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 12, marginTop: 8 },
  barRowSelected: { backgroundColor: '#596CFF', borderColor: '#596CFF' },
  barName: { fontWeight: '700', color: 'black' },
  barAddress: { color: 'grey', fontSize: 12 },
  selectedText: { color: 'white' },
  stars: { flexDirection: 'row', gap: 8 },
  star: { fontSize: 40, color: '#ddd' },
  starActive: { color: '#FFB400' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderColor: '#596CFF', borderRadius: 20, paddingVertical: 6, paddingHorizontal: 14 },
  chipSelected: { backgroundColor: '#596CFF' },
  chipText: { color: '#596CFF', fontWeight: '600', fontSize: 13 },
  button: { backgroundColor: '#596CFF', paddingVertical: 16, borderRadius: 20, marginTop: 30 },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { textAlign: 'center', color: 'white', fontSize: 14, fontWeight: '700' },
});
