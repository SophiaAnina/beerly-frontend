import { useRef, useState, type ComponentProps, type Ref } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import BarReviewForm from '@/components/review/BarReviewForm';
import BeerReviewForm from '@/components/review/BeerReviewForm';

type Kind = 'bar' | 'beer';

export default function Review() {
  const router = useRouter();
  const { barId } = useLocalSearchParams<{ barId?: string }>();
  const [kind, setKind] = useState<Kind>('bar');
  const scrollRef = useRef<ComponentProps<typeof ScrollView>['ref'] extends Ref<infer T> | undefined ? T : never>(null);
  const formY = useRef(0);

  const onSubmitted = () => router.push({ pathname: '/profile/my-reviews', params: { kind } });
  const onReveal = (y: number) => scrollRef.current?.scrollTo({ y: formY.current + y, animated: true });

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView ref={scrollRef} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Write a review</Text>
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
        <View onLayout={(event) => (formY.current = event.nativeEvent.layout.y)}>
          {kind === 'bar' ? (
            <BarReviewForm barIdParam={barId} onSubmitted={onSubmitted} onReveal={onReveal} />
          ) : (
            <BeerReviewForm onSubmitted={onSubmitted} onReveal={onReveal} />
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#596CFF' },
  content: { padding: 20, paddingTop: 60 },
  title: { color: 'white', fontSize: 26, fontWeight: 'bold', marginBottom: 16 },
  tabs: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 20, borderWidth: 1, borderColor: 'white' },
  tabActive: { backgroundColor: 'white' },
  tabText: { textAlign: 'center', color: 'white', fontWeight: '700' },
  tabTextActive: { color: '#596CFF' },
});
