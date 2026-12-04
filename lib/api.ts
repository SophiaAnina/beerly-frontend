import { API_URL } from '@/constants/api';

export type Atmosphere = { atmosphere_id: string; atmosphere_name: string };
export type Characteristic = { characteristic_id: string; characteristic_name: string };

// The backend returns decimal columns as strings.
export type Bar = {
  bar_id: string;
  bar_name: string;
  bar_address: string;
  bar_latitude: string;
  bar_longitude: string;
  // "seed" for the bars that shipped with the database, otherwise the id of the user who added it.
  created_by: string;
  atmospheres: Atmosphere[];
  characteristics: Characteristic[];
};

export type BarReview = {
  bar_review_id: string;
  bar: Pick<Bar, 'bar_id' | 'bar_name' | 'bar_address'>;
  bar_rating: number;
  bar_comment: string | null;
  atmospheres: Atmosphere[];
  characteristics: Characteristic[];
  bar_review_created: string;
};

// GET /bar-reviews/bar/:id doesn't include the bar itself.
export type BarReviewForBar = Omit<BarReview, 'bar'>;

export type NewBar = {
  bar_name: string;
  bar_address: string;
  bar_latitude: number;
  bar_longitude: number;
  created_by: string;
};

export type NewBarReview = {
  user_id: string;
  bar_id: string;
  bar_rating: number;
  bar_comment?: string;
  atmosphere_ids: string[];
  characteristic_ids: string[];
};

export type BeerFlavor = { beer_flavor_id: string; beer_flavor_name: string };

// A beer as served by one bar; this is what beer reviews are attached to.
export type BarBeer = {
  bar_beer_id: string;
  bar: Pick<Bar, 'bar_id' | 'bar_name' | 'bar_address'>;
  beer: { beer_id: string; beer_name: string; beer_abv: string | null };
  beer_serving: { beer_serving_id: string; beer_serving_name: string };
  bar_beer_is_active: boolean;
  bar_beer_price: number;
};

// The backend only returns the bar_beer's own columns here, not its bar or beer.
export type BeerReview = {
  beer_review_id: string;
  bar_beer: { bar_beer_id: string };
  beer_rating: number;
  beer_comment: string | null;
  beer_flavors: BeerFlavor[];
  beer_review_created: string;
};

export type NewBeerReview = {
  user_id: string;
  bar_beer_id: string;
  beer_rating: number;
  beer_comment?: string;
  beer_flavor_ids: string[];
};

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, init);
  } catch {
    throw new ApiError('Could not reach the server', 0);
  }

  // Some endpoints answer 200 with an empty body when nothing is found.
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const message = Array.isArray(data?.message) ? data.message.join('\n') : data?.message;
    throw new ApiError(message ?? `Request failed (${response.status})`, response.status);
  }
  return data as T;
}

export const api = {
  getBars: () => request<Bar[]>('/bars'),
  getBar: (id: string) => request<Bar>(`/bars/${id}`),
  // The backend returns the saved bar without its atmospheres and characteristics.
  createBar: (bar: NewBar) =>
    request<Omit<Bar, 'atmospheres' | 'characteristics'>>('/bars', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bar),
    }),
  getReviewsForBar: (barId: string) => request<BarReviewForBar[]>(`/bar-reviews/bar/${barId}`),
  getAtmospheres: () => request<Atmosphere[]>('/atmospheres'),
  getCharacteristics: () => request<Characteristic[]>('/characteristics'),
  getReview: (id: string) => request<BarReview | null>(`/bar-reviews/${id}`),
  // Newest first.
  getAllReviews: () => request<BarReview[]>('/bar-reviews'),
  createReview: (review: NewBarReview) =>
    request<BarReview>('/bar-reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(review),
    }),
  getBeerFlavors: () => request<BeerFlavor[]>('/beer-flavors'),
  getBarBeers: () => request<BarBeer[]>('/bar-beers'),
  getBeerReview: (id: string) => request<BeerReview | null>(`/beer-reviews/${id}`),
  createBeerReview: (review: NewBeerReview) =>
    request<BeerReview>('/beer-reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(review),
    }),
  getMyUserId: async (token: string) =>
    (await request<{ user_id: string }>('/users/me', { headers: { Authorization: `Bearer ${token}` } })).user_id,
};
