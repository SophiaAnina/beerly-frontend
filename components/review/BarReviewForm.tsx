import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from 'expo-router';

import { api, Atmosphere, Bar, Characteristic } from '@/lib/api';
import { addMyReviewId } from '@/lib/myReviews';
import { ChipSelect, formStyles as styles, StarRating, toggleId, useReviewSubmit, useRevealOnLayout } from './shared';
import AddBar from './AddBar';

const MAX_COMMENT_LENGTH = 200;


type Props = {
  // A bar chosen from the map arrives from the route.
  barIdParam?: string;
  onSubmitted: () => void;
  onInputFocus?: () => void;
  // Called with the offset of the review details once a bar has been chosen.
  onReveal?: (y: number) => void;
};

export default function BarReviewForm({ barIdParam, onSubmitted, onInputFocus, onReveal }: Props) {
  const { submitting, submit } = useReviewSubmit();

  const [bars, setBars] = useState<Bar[]>([]);
  const [atmospheres, setAtmospheres] = useState<Atmosphere[]>([]);
  const [characteristics, setCharacteristics] = useState<Characteristic[]>([]);
  const [loading, setLoading] = useState(true);

  const [barId, setBarId] = useState<string | null>(null);
  const [barFilter, setBarFilter] = useState('');
  const [showAddBar, setShowAddBar] = useState(false);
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

  const [lastBarIdParam, setLastBarIdParam] = useState(barIdParam);
  if (barIdParam !== lastBarIdParam) {
    setLastBarIdParam(barIdParam);
    if (barIdParam) setBarId(barIdParam);
  }

  const selectedBar = bars.find((bar) => bar.bar_id === barId);

  const visibleBars = useMemo(() => {
    const term = barFilter.trim().toLowerCase();
    return bars.filter((bar) => `${bar.bar_name} ${bar.bar_address}`.toLowerCase().includes(term));
  }, [bars, barFilter]);

  const revealOnLayout = useRevealOnLayout(selectedBar?.bar_id ?? null, onReveal);

  const resetForm = () => {
    setBarId(null);
    setShowAddBar(false);
    setBarFilter('');
    setRating(0);
    setComment('');
    setAtmosphereIds([]);
    setCharacteristicIds([]);
  };

  const handleSubmit = () => {
    if (!barId) return Alert.alert('Missing bar', 'Choose the bar you want to review.');
    if (rating < 1) return Alert.alert('Missing rating', 'Give the bar a rating from 1 to 5.');

    const trimmedComment = comment.trim();
    submit(
      async (userId) => {
        const review = await api.createReview({
          bar_id: barId,
          bar_rating: rating,
          ...(trimmedComment ? { bar_comment: trimmedComment } : {}),
          atmosphere_ids: atmosphereIds,
          characteristic_ids: characteristicIds,
        });
        await addMyReviewId(userId, review.bar_review_id);
      },
      () => {
        resetForm();
        onSubmitted();
      },
    );
  };

  if (loading) return <ActivityIndicator color="#596CFF" />;

  return (
    <View style={styles.card}>
      <Text style={styles.label}>Bar</Text>
      {selectedBar ? (
        <>
          <View style={[styles.row, styles.rowSelected]}>
            <Text style={[styles.rowTitle, styles.selectedText]}>{selectedBar.bar_name}</Text>
            <Text style={[styles.rowSubtitle, styles.selectedText]}>{selectedBar.bar_address}</Text>
          </View>
          <TouchableOpacity onPress={() => setBarId(null)}>
            <Text style={styles.link}>Change bar</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          <TextInput
            style={styles.input}
            placeholder="Search bars"
            placeholderTextColor="#596CFF80"
            value={barFilter}
            onChangeText={setBarFilter}
            onFocus={onInputFocus}
            autoCorrect={false}
          />
          {visibleBars.map((bar) => (
            <TouchableOpacity key={bar.bar_id} style={styles.row} onPress={() => setBarId(bar.bar_id)}>
              <Text style={styles.rowTitle}>{bar.bar_name}</Text>
              <Text style={styles.rowSubtitle}>{bar.bar_address}</Text>
            </TouchableOpacity>
          ))}
          {visibleBars.length === 0 && <Text style={styles.muted}>No bars found</Text>}

          {showAddBar ? (
            <AddBar
              initialName={barFilter}
              atmospheres={atmospheres}
              characteristics={characteristics}
              onInputFocus={onInputFocus}
              onAdded={(bar) => {
                setBars((current) => [...current, bar]);
                setBarId(bar.bar_id);
                setBarFilter('');
                setShowAddBar(false);
              }}
            />
          ) : (
            <TouchableOpacity onPress={() => setShowAddBar(true)}>
              <Text style={styles.link}>Can&apos;t find the bar? Add it</Text>
            </TouchableOpacity>
          )}
        </>
      )}

      {selectedBar && (
        <View onLayout={revealOnLayout}>
          <Text style={styles.label}>Rating</Text>
          <StarRating value={rating} onChange={setRating} />

          <Text style={styles.label}>Comment</Text>
          <TextInput
            style={[styles.input, styles.commentInput]}
            placeholder="What did you think? (optional)"
            placeholderTextColor="#596CFF80"
            value={comment}
            onChangeText={setComment}
            onFocus={onInputFocus}
            maxLength={MAX_COMMENT_LENGTH}
            multiline
          />
          <Text style={styles.counter}>
            {comment.length}/{MAX_COMMENT_LENGTH}
          </Text>

          <Text style={styles.label}>Atmosphere</Text>
          <ChipSelect
            options={atmospheres.map((a) => ({ id: a.atmosphere_id, name: a.atmosphere_name }))}
            selected={atmosphereIds}
            onToggle={(id) => setAtmosphereIds((ids) => toggleId(ids, id))}
          />

          <Text style={styles.label}>Characteristics</Text>
          <ChipSelect
            options={characteristics.map((c) => ({ id: c.characteristic_id, name: c.characteristic_name }))}
            selected={characteristicIds}
            onToggle={(id) => setCharacteristicIds((ids) => toggleId(ids, id))}
          />

          <TouchableOpacity
            onPress={handleSubmit}
            disabled={submitting}
            style={[styles.button, submitting && styles.buttonDisabled]}>
            {submitting ? <ActivityIndicator color="white" /> : <Text style={styles.buttonText}>Submit review</Text>}
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}
