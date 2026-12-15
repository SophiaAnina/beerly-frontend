import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';

import { Text, View } from '@/components/Themed';
import { useAuth } from '@/context/auth';
import { api, ApiError, BarReview } from '@/lib/api';
import { loadMyBeerReviews, loadMyReviews, MyBeerReview } from '@/lib/myReviews';

type Kind = 'bar' | 'beer';

type Card = {
  id: string;
  title: string;
  subtitle: string;
  rating: number;
  comment: string | null;
  tags: { id: string; name: string }[];
  created: string;
};

const barCard = (review: BarReview): Card => ({
  id: review.bar_review_id,
  title: review.bar.bar_name,
  subtitle: review.bar.bar_address,
  rating: review.bar_rating,
  comment: review.bar_comment,
  tags: [
    ...review.atmospheres.map((a) => ({ id: a.atmosphere_id, name: a.atmosphere_name })),
    ...review.characteristics.map((c) => ({ id: c.characteristic_id, name: c.characteristic_name })),
  ],
  created: review.bar_review_created,
});

const beerCard = (review: MyBeerReview): Card => ({
  id: review.beer_review_id,
  title: review.barBeer?.beer.beer_name ?? 'Unknown beer',
  subtitle: review.barBeer
    ? `${review.barBeer.bar.bar_name} · ${review.barBeer.beer_serving.beer_serving_name}`
    : 'Unknown bar',
  rating: review.beer_rating,
  comment: review.beer_comment,
  tags: review.beer_flavors.map((f) => ({ id: f.beer_flavor_id, name: f.beer_flavor_name })),
  created: review.beer_review_created,
});

export default function MyReviews() {
  const { token, signOut } = useAuth();
  const router = useRouter();
  const { kind: kindParam } = useLocalSearchParams<{ kind?: Kind }>();

  const [kind, setKind] = useState<Kind>(kindParam === 'beer' ? 'beer' : 'bar');
  const [lastKindParam, setLastKindParam] = useState(kindParam);
  if (kindParam !== lastKindParam) {
    setLastKindParam(kindParam);
    if (kindParam) setKind(kindParam === 'beer' ? 'beer' : 'bar');
  }

  const [barCards, setBarCards] = useState<Card[]>([]);
  const [beerCards, setBeerCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!token) return;
    try {
      const userId = await api.getMyUserId(token);
      const [barReviews, beerReviews] = await Promise.all([loadMyReviews(userId), loadMyBeerReviews(userId)]);
      setBarCards(barReviews.map(barCard));
      setBeerCards(beerReviews.map(beerCard));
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
  const cards = kind === 'bar' ? barCards : beerCards;

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={goBack}>
        <Text style={styles.back}>‹ Back</Text>
      </TouchableOpacity>
      <Text style={styles.subtitle}>YOUR REVIEWS</Text>
      <Text style={styles.title}>My reviews</Text>

      <View style={styles.tabs}>
        {(['bar', 'beer'] as const).map((value) => (
          <TouchableOpacity
            key={value}
            style={[styles.tab, kind === value && styles.tabActive]}
            onPress={() => setKind(value)}>
            <Text style={[styles.tabText, kind === value && styles.tabTextActive]}>
              {value === 'bar' ? `Bars (${barCards.length})` : `Beers (${beerCards.length})`}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator color="#596CFF" style={styles.loader} />
      ) : (
        <FlatList
          data={cards}
          keyExtractor={(card) => card.id}
          contentContainerStyle={styles.list}
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            load();
          }}
          ListEmptyComponent={
            <Text style={styles.empty}>
              {kind === 'bar' ? "You haven't reviewed any bars yet" : "You haven't reviewed any beers yet"}
            </Text>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardSubtitle}>{item.subtitle}</Text>
              <Text style={styles.stars}>
                {'★'.repeat(item.rating)}
                <Text style={styles.starsOff}>{'★'.repeat(5 - item.rating)}</Text>
              </Text>
              {item.comment ? <Text style={styles.comment}>{item.comment}</Text> : null}
              <View style={styles.chips}>
                {item.tags.map((tag) => (
                  <View key={tag.id} style={styles.chip}>
                    <Text style={styles.chipText}>{tag.name}</Text>
                  </View>
                ))}
              </View>
              <Text style={styles.date}>{new Date(item.created).toLocaleDateString()}</Text>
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
  tabs: { flexDirection: 'row', backgroundColor: 'white', borderRadius: 20, padding: 4, marginBottom: 16 },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 16, backgroundColor: 'transparent' },
  tabActive: { backgroundColor: '#596CFF' },
  tabText: { textAlign: 'center', fontWeight: '700', color: '#596CFF' },
  tabTextActive: { color: 'white' },
  loader: { marginTop: 40 },
  list: { gap: 16, paddingBottom: 40 },
  empty: { color: 'grey', textAlign: 'center', marginTop: 40, backgroundColor: 'transparent' },
  card: { backgroundColor: 'white', borderRadius: 20, padding: 20 },
  cardTitle: { fontSize: 18, fontWeight: '700', color: 'black' },
  cardSubtitle: { color: 'grey', fontSize: 12 },
  stars: { fontSize: 24, color: '#FFB400', marginTop: 8 },
  starsOff: { color: '#ddd' },
  comment: { color: 'black', marginTop: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 ,backgroundColor:'white'},
  chip: { backgroundColor: 'transparent', borderWidth: 1, borderColor: '#596CFF', borderRadius: 20, paddingVertical: 10, paddingHorizontal: 20 },
  chipText: { color: '#596CFF', fontSize: 12, fontWeight: '600' },
  date: { color: 'grey', fontSize: 12, marginTop: 10 },
});
