import { apiFetch } from './api';

export type Option = { id: string; name: string };

export type Beer = { beer_id: string; beer_name: string };

export type BarBeer = {
  bar_beer_id: string;
  bar_beer_size: number;
  bar_beer_price: number;
  beer: Beer;
  beer_serving: { beer_serving_id: string; beer_serving_name: string };
};

export type NewBar = {
  bar_name: string;
  bar_address: string;
  bar_latitude: number;
  bar_longitude: number;
};

export type ReviewOptions = {
  atmospheres: Option[];
  characteristics: Option[];
  flavors: Option[];
  servings: Option[];
  beers: Option[];
};

export async function fetchFilterOptions(signal?: AbortSignal) {
  const [atmospheres, beerTypes] = await Promise.all([
    apiFetch<{ atmosphere_id: string; atmosphere_name: string }[]>('/atmospheres', { signal }),
    apiFetch<{ beer_type_id: string; beer_type_name: string }[]>('/beer-types', { signal }),
  ]);
  return {
    atmospheres: atmospheres.map((a) => ({ id: a.atmosphere_id, name: a.atmosphere_name })),
    beerTypes: beerTypes.map((t) => ({ id: t.beer_type_id, name: t.beer_type_name })),
  };
}

export async function fetchReviewOptions(signal?: AbortSignal): Promise<ReviewOptions> {
  const [atmospheres, characteristics, flavors, servings, beers] = await Promise.all([
    apiFetch<{ atmosphere_id: string; atmosphere_name: string }[]>('/atmospheres', { signal }),
    apiFetch<{ characteristic_id: string; characteristic_name: string }[]>('/characteristics', { signal }),
    apiFetch<{ beer_flavor_id: string; beer_flavor_name: string }[]>('/beer-flavors', { signal }),
    apiFetch<{ beer_serving_id: string; beer_serving_name: string }[]>('/beer-servings', { signal }),
    apiFetch<Beer[]>('/beers', { signal }),
  ]);
  return {
    atmospheres: atmospheres.map((a) => ({ id: a.atmosphere_id, name: a.atmosphere_name })),
    characteristics: characteristics.map((c) => ({ id: c.characteristic_id, name: c.characteristic_name })),
    flavors: flavors.map((f) => ({ id: f.beer_flavor_id, name: f.beer_flavor_name })),
    servings: servings.map((s) => ({ id: s.beer_serving_id, name: s.beer_serving_name })),
    beers: beers.map((b) => ({ id: b.beer_id, name: b.beer_name })),
  };
}

export const fetchBarBeers = (barId: string, signal?: AbortSignal) =>
  apiFetch<BarBeer[]>(`/bar-beers/bar/${barId}`, { signal });

export const createBar = (token: string, bar: NewBar) =>
  apiFetch<{ bar_id: string; bar_name: string }>('/bars', { token, method: 'POST', body: bar });

export const createBarBeer = (
  token: string,
  body: { bar_id: string; beer_id: string; beer_serving_id: string; bar_beer_size: number; bar_beer_price: number },
) => apiFetch<{ bar_beer_id: string }>('/bar-beers', { token, method: 'POST', body });

export const createBarReview = (
  token: string,
  body: { bar_id: string; bar_rating: number; bar_comment?: string; atmosphere_ids: string[]; characteristic_ids: string[] },
) => apiFetch('/bar-reviews', { token, method: 'POST', body });

export const createBeerReview = (
  token: string,
  body: { bar_beer_id: string; beer_rating: number; beer_comment?: string; beer_flavor_ids: string[] },
) => apiFetch('/beer-reviews', { token, method: 'POST', body });

export type MyReview = {
  id: string;
  kind: 'bar' | 'beer';
  title: string;
  subtitle: string;
  rating: number;
  comment: string | null;
  tags: string[];
  createdAt: string;
};

type BarReviewResponse = {
  bar_review_id: string;
  bar_rating: number;
  bar_comment: string | null;
  bar_review_created: string;
  bar: { bar_name: string };
  atmospheres: { atmosphere_name: string }[];
  characteristics: { characteristic_name: string }[];
};

type BeerReviewResponse = {
  beer_review_id: string;
  beer_rating: number;
  beer_comment: string | null;
  beer_review_created: string;
  bar_beer: { bar: { bar_name: string }; beer: { beer_name: string } };
  beer_flavors: { beer_flavor_name: string }[];
};

// The backend identifies the user from the JWT, so only the token is needed
export async function fetchMyReviews(token: string, signal?: AbortSignal): Promise<MyReview[]> {
  const [barReviews, beerReviews] = await Promise.all([
    apiFetch<BarReviewResponse[]>('/bar-reviews/mine', { token, signal }),
    apiFetch<BeerReviewResponse[]>('/beer-reviews/mine', { token, signal }),
  ]);

  const reviews: MyReview[] = [
    ...barReviews.map((r): MyReview => ({
      id: r.bar_review_id,
      kind: 'bar',
      title: r.bar.bar_name,
      subtitle: 'Bar review',
      rating: r.bar_rating,
      comment: r.bar_comment,
      tags: [...r.atmospheres.map((a) => a.atmosphere_name), ...r.characteristics.map((c) => c.characteristic_name)],
      createdAt: r.bar_review_created,
    })),
    ...beerReviews.map((r): MyReview => ({
      id: r.beer_review_id,
      kind: 'beer',
      title: r.bar_beer.beer.beer_name,
      subtitle: `Beer review · ${r.bar_beer.bar.bar_name}`,
      rating: r.beer_rating,
      comment: r.beer_comment,
      tags: r.beer_flavors.map((f) => f.beer_flavor_name),
      createdAt: r.beer_review_created,
    })),
  ];
  return reviews.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
