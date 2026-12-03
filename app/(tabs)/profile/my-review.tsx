import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Text, View } from '@/components/Themed';
import { useAuth } from '@/context/auth';
import { ApiError } from '@/services/api';
import { MyReview, fetchMyReviews } from '@/services/reviews';

const formatDate = (iso: string) => new Date(iso).toLocaleDateString();

export default function MyReviews() {
  const { token, signOut } = useAuth();
  const router = useRouter();
  const [reviews, setReviews] = useState<MyReview[] | null>(null);

  // Reload on focus so a review just submitted on the Add tab shows up
  useFocusEffect(
    useCallback(() => {
      if (!token) return;
      const controller = new AbortController();
      fetchMyReviews(token, controller.signal)
        .then(setReviews)
        .catch((error) => {
          if (error?.name === 'AbortError') return;
          // Expired or invalid token: end the session
          if (error instanceof ApiError && error.status === 401) {
            signOut();
            return;
          }
          Alert.alert('Error', error instanceof Error ? error.message : 'Could not reach the server');
        });
      return () => controller.abort();
    }, [token, signOut]),
  );

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.back}>← Back</Text>
      </TouchableOpacity>
      <Text style={styles.subtitle}>YOUR ACTIVITY</Text>
      <Text style={styles.title}>My reviews</Text>

      {reviews === null && <ActivityIndicator style={styles.loader} color="#596CFF" />}
      {reviews?.length === 0 && <Text style={styles.empty}>You haven&apos;t reviewed anything yet</Text>}

      <ScrollView contentContainerStyle={styles.list}>
        {reviews?.map((review) => (
          <View key={`${review.kind}-${review.id}`} style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>{review.title}</Text>
              <Text style={styles.rating}>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</Text>
            </View>
            <Text style={styles.meta}>
              {review.subtitle} · {formatDate(review.createdAt)}
            </Text>
            {!!review.comment && <Text style={styles.comment}>{review.comment}</Text>}
            {review.tags.length > 0 && (
              <View style={styles.tags}>
                {review.tags.map((tag) => (
                  <Text key={tag} style={styles.tag}>
                    {tag}
                  </Text>
                ))}
              </View>
            )}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20, paddingTop: 60, backgroundColor: '#ddd' },
  back: { color: '#596CFF', fontSize: 18, fontWeight: '700', marginBottom: 10 },
  subtitle: { fontSize: 14, color: '#596CFF' },
  title: { fontSize: 40, fontWeight: 'bold', color: 'black', marginBottom: 10 },
  loader: { marginTop: 40 },
  empty: { color: 'grey', fontSize: 16, marginTop: 20 },
  list: { gap: 12, paddingBottom: 40 },
  card: { backgroundColor: 'white', borderRadius: 20, padding: 16, gap: 6 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, backgroundColor: 'transparent' },
  cardTitle: { fontSize: 18, fontWeight: '800', flexShrink: 1 },
  rating: { fontSize: 16, color: '#596CFF' },
  meta: { fontSize: 13, color: 'grey' },
  comment: { fontSize: 16 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, backgroundColor: 'transparent' },
  tag: {
    fontSize: 13,
    fontWeight: '600',
    color: '#596CFF',
    borderWidth: 1,
    borderColor: '#596CFF',
    borderRadius: 12,
    paddingVertical: 2,
    paddingHorizontal: 10,
    overflow: 'hidden',
  },
});
