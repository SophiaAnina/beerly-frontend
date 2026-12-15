import AsyncStorage from '@react-native-async-storage/async-storage';

import { api, BarBeer, BarReview, BeerReview } from './api';

export type MyBeerReview = BeerReview & { barBeer: BarBeer | null };

// The backend has no "reviews by user" endpoint and review responses don't include the author,
// so the ids of the reviews a user writes are remembered on the device, per user.
const barKey = (userId: string) => `my_review_ids:${userId}`;
const beerKey = (userId: string) => `my_beer_review_ids:${userId}`;

async function getIds(key: string): Promise<string[]> {
  const raw = await AsyncStorage.getItem(key);
  return raw ? (JSON.parse(raw) as string[]) : [];
}

async function addId(key: string, id: string): Promise<void> {
  const ids = await getIds(key);
  await AsyncStorage.setItem(key, JSON.stringify([id, ...ids.filter((existing) => existing !== id)]));
}

export const getMyReviewIds = (userId: string) => getIds(barKey(userId));
export const addMyReviewId = (userId: string, reviewId: string) => addId(barKey(userId), reviewId);
export const getMyBeerReviewIds = (userId: string) => getIds(beerKey(userId));
export const addMyBeerReviewId = (userId: string, reviewId: string) => addId(beerKey(userId), reviewId);

export async function loadMyReviews(userId: string): Promise<BarReview[]> {
  const ids = await getMyReviewIds(userId);
  const reviews = await Promise.all(ids.map((id) => api.getReview(id)));
  return reviews
    .filter((review): review is BarReview => review !== null)
    .sort((a, b) => b.bar_review_created.localeCompare(a.bar_review_created));
}

export async function loadMyBeerReviews(userId: string): Promise<MyBeerReview[]> {
  const ids = await getMyBeerReviewIds(userId);
  if (ids.length === 0) return [];

  // A beer review only carries its bar_beer id, so the beer and bar names are looked up separately.
  const [reviews, barBeers] = await Promise.all([
    Promise.all(ids.map((id) => api.getBeerReview(id))),
    api.getBarBeers(),
  ]);
  const barBeerById = new Map(barBeers.map((barBeer) => [barBeer.bar_beer_id, barBeer])); 

  return reviews
    .filter((review): review is BeerReview => review !== null)
    .map((review) => ({ ...review, barBeer: barBeerById.get(review.bar_beer.bar_beer_id) ?? null }))
    .sort((a, b) => b.beer_review_created.localeCompare(a.beer_review_created));
}
