import { useState } from 'react';
import { Animated, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import useKeyboardAvoid from '../(onboarding)/components/keyboardAvoid';

import BarReviewForm from '@/components/review/BarReviewForm';
import BeerReviewForm from '@/components/review/BeerReviewForm';
import { Text, View } from '@/components/Themed';

type Kind = 'bar' | 'beer';

export default function Review() {
  const router = useRouter();
  const { barId } = useLocalSearchParams<{ barId?: string }>();
  const [kind, setKind] = useState<Kind>('bar');
  const { translateY, handleFocus } = useKeyboardAvoid();

  // A bar picked on the map means a bar review.
  const [lastBarId, setLastBarId] = useState(barId);
  if (barId !== lastBarId) {
    setLastBarId(barId);
    if (barId) setKind('bar');
  }

  const handleSubmitted = (submitted: Kind) => {
    router.setParams({ barId: undefined });
    router.push({ pathname: '/profile/my-reviews', params: { kind: submitted } });
  };

  return (
    <Animated.View style={[styles.container, { transform: [{ translateY }] }]}>
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.subtitle}>NEW REVIEW</Text>
      <Text style={styles.title}>{kind === 'bar' ? 'Review a bar' : 'Review a beer'}</Text>
      <Text style={styles.description}>
        {kind === 'bar'
          ? "Pick a bar, rate it and tell others what it's like"
          : 'Pick a beer served at a bar, rate it and describe the flavor'}
      </Text>

      <View style={styles.tabs}>
        {(['bar', 'beer'] as const).map((value) => (
          <TouchableOpacity
            key={value}
            style={[styles.tab, kind === value && styles.tabActive]}
            onPress={() => setKind(value)}>
            <Text style={[styles.tabText, kind === value && styles.tabTextActive]}>
              {value === 'bar' ? 'Bar' : 'Beer'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Both forms stay mounted so switching tabs doesn't discard what was typed. */}
      <View style={[styles.form, kind !== 'bar' && styles.hidden]}>
        <BarReviewForm barIdParam={barId} onSubmitted={() => handleSubmitted('bar')} onInputFocus={handleFocus} />
      </View>
      <View style={[styles.form, kind !== 'beer' && styles.hidden]}>
        <BeerReviewForm onSubmitted={() => handleSubmitted('beer')} onInputFocus={handleFocus} />
      </View>
    </ScrollView>
            </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ddd' },
  content: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 40 },
  title: { fontSize: 40, fontWeight: 'bold', color: 'black', backgroundColor: 'transparent' },
  subtitle: { fontSize: 14, color: '#596CFF', backgroundColor: 'transparent' },
  description: { fontSize: 14, color: 'grey', marginBottom: 20, backgroundColor: 'transparent' },
  tabs: { flexDirection: 'row', backgroundColor: 'white', borderRadius: 20, padding: 4, marginBottom: 16 },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 16, backgroundColor: 'transparent' },
  tabActive: { backgroundColor: '#596CFF' },
  tabText: { textAlign: 'center', fontWeight: '700', color: '#596CFF' },
  tabTextActive: { color: 'white' },
  form: { backgroundColor: 'transparent' },
  hidden: { display: 'none' },
});
