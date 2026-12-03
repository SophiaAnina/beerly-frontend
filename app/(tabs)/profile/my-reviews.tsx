import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';

import { Text, View } from '@/components/Themed';
import { useAuth } from '@/context/auth';
import { api, ApiError, BarReview } from '@/lib/api';
import { loadMyReviews } from '@/lib/myReviews';

export default function MyReviews() {
  const { token, signOut } = useAuth();
  const router = useRouter();
  const [reviews, setReviews] = useState<BarReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!token) return;
    try {
      const userId = await api.getMyUserId(token);
      setReviews(await loadMyReviews(userId));
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        await signOut();
        return;
      }
      Alert.alert('Error', error instanceof Error ? error.message : 'Could not load your reviews');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token, signOut]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/profile'));

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={goBack}>
        <Text style={styles.back}>‹ Back</Text>
      </TouchableOpacity>
      <Text style={styles.subtitle}>YOUR REVIEWS</Text>
      <Text style={styles.title}>My reviews</Text>

      {loading ? (
        <ActivityIndicator color="#596CFF" style={styles.loader} />
      ) : (
        <FlatList
          data={reviews}
          keyExtractor={(review) => review.bar_review_id}
          contentContainerStyle={styles.list}
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            load();
          }}
          ListEmptyComponent={<Text style={styles.empty}>You haven&apos;t reviewed anything yet</Text>}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.barName}>{item.bar.bar_name}</Text>
              <Text style={styles.barAddress}>{item.bar.bar_address}</Text>
              <Text style={styles.stars}>
                {'★'.repeat(item.bar_rating)}
                <Text style={styles.starsOff}>{'★'.repeat(5 - item.bar_rating)}</Text>
              </Text>
              {item.bar_comment ? <Text style={styles.comment}>{item.bar_comment}</Text> : null}
              <View style={styles.chips}>
                {[
                  ...item.atmospheres.map((a) => ({ id: a.atmosphere_id, name: a.atmosphere_name })),
                  ...item.characteristics.map((c) => ({ id: c.characteristic_id, name: c.characteristic_name })),
                ].map((tag) => (
                  <View key={tag.id} style={styles.chip}>
                    <Text style={styles.chipText}>{tag.name}</Text>
                  </View>
                ))}
              </View>
              <Text style={styles.date}>{new Date(item.bar_review_created).toLocaleDateString()}</Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20, paddingTop: 60, backgroundColor: '#ddd' },
  back: { color: '#596CFF', fontSize: 16, fontWeight: 'bold', marginBottom: 10, backgroundColor: 'transparent' },
  subtitle: { fontSize: 14, color: '#596CFF', backgroundColor: 'transparent' },
  title: { fontSize: 40, fontWeight: 'bold', color: 'black', marginBottom: 20, backgroundColor: 'transparent' },
  loader: { marginTop: 40 },
  list: { gap: 16, paddingBottom: 40 },
  empty: { color: 'grey', textAlign: 'center', marginTop: 40, backgroundColor: 'transparent' },
  card: { backgroundColor: 'white', borderRadius: 20, padding: 20 },
  barName: { fontSize: 18, fontWeight: '700', color: 'black' },
  barAddress: { color: 'grey', fontSize: 12 },
  stars: { fontSize: 24, color: '#FFB400', marginTop: 8 },
  starsOff: { color: '#ddd' },
  comment: { color: 'black', marginTop: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  chip: { backgroundColor: 'transparent', borderWidth: 1, borderColor: '#596CFF', borderRadius: 20, paddingVertical: 3, paddingHorizontal: 10 },
  chipText: { color: '#596CFF', fontSize: 12, fontWeight: '600' },
  date: { color: 'grey', fontSize: 12, marginTop: 10 },
});
