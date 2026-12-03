import AsyncStorage from '@react-native-async-storage/async-storage';

import { api, BarReview } from './api';

// The backend has no "reviews by user" endpoint and review responses don't include the author,
// so the ids of the reviews a user writes are remembered on the device, per user.
const key = (userId: string) => `my_review_ids:${userId}`;

export async function getMyReviewIds(userId: string): Promise<string[]> {
  const raw = await AsyncStorage.getItem(key(userId));
  return raw ? (JSON.parse(raw) as string[]) : [];
}

export async function addMyReviewId(userId: string, reviewId: string): Promise<void> {
  const ids = await getMyReviewIds(userId);
  await AsyncStorage.setItem(key(userId), JSON.stringify([reviewId, ...ids.filter((id) => id !== reviewId)]));
}

export async function loadMyReviews(userId: string): Promise<BarReview[]> {
  const ids = await getMyReviewIds(userId);
  const reviews = await Promise.all(ids.map((id) => api.getReview(id)));
  return reviews
    .filter((review): review is BarReview => review !== null)
    .sort((a, b) => b.bar_review_created.localeCompare(a.bar_review_created));
}
