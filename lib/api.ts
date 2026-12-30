import { API_URL } from '@/constants/api';
import { storage } from '@/context/auth';

export type Atmosphere = { atmosphere_id: string; atmosphere_name: string };
export type Characteristic = { characteristic_id: string; characteristic_name: string };
export type BeerFlavor = { beer_flavor_id: string; beer_flavor_name: string };
export type BeerType = { beer_type_id: string; beer_type_name: string };
export type Brewery = { brewery_id: string; brewery_name: string };
export type BeerServing = { beer_serving_id: string; beer_serving_name: string };
export type Beer = { beer_id: string; beer_name: string; beer_abv: string | null; beer_is_active: boolean };

export type Bar = {
  bar_id: string;
  bar_name: string;
  bar_address: string;
  bar_latitude: string;
  bar_longitude: string;
  created_by: string;
  atmospheres: Atmosphere[];
  characteristics: Characteristic[];
};

export type BarBeer = {
  bar_beer_id: string;
  bar_beer_price: number;
  bar_beer_is_active: boolean;
  bar: Bar;
  beer: { beer_id: string; beer_name: string; beer_abv: string | null; beer_type?: BeerType };
  beer_serving: { beer_serving_id: string; beer_serving_name: string };
};

export type BarReview = {
  bar_review_id: string;
  bar: Bar;
  bar_rating: number;
  bar_comment: string | null;
  atmospheres: Atmosphere[];
  characteristics: Characteristic[];
  bar_review_created: string;
};
export type BarReviewForBar = BarReview;

export type BeerReview = {
  beer_review_id: string;
  bar_beer: { bar_beer_id: string };
  beer_rating: number;
  beer_comment: string | null;
  beer_flavors: BeerFlavor[];
  beer_review_created: string;
};

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

async function request<T>(path: string, body?: unknown, token?: string | null): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  // Lookups of a missing id return 200 with an empty body, so parse defensively.
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) {
    const message = data?.message;
    throw new ApiError(Array.isArray(message) ? message.join(', ') : (message ?? `Request failed (${response.status})`), response.status);
  }
  return data;
}

// The backend takes the author from the token, so writes only send the form fields.
const post = async <T>(path: string, body: object) => request<T>(path, body, await storage.get());

export const api = {
  getBars: () => request<Bar[]>('/bars'),
  // Beers of soft-deleted bars come back with bar: null, so drop them.
  getBarBeers: async () => (await request<BarBeer[]>('/bar-beers')).filter((b) => b.bar && b.beer && b.beer_serving),
  
  getAtmospheres: () => request<Atmosphere[]>('/atmospheres'),
  
  getCharacteristics: () => request<Characteristic[]>('/characteristics'),
  
  getBeerTypes: () => request<BeerType[]>('/beer-types'),

  getBeerFlavors: () => request<BeerFlavor[]>('/beer-flavors'),

  getBeers: () => request<Beer[]>('/beers'),

  getBreweries: () => request<Brewery[]>('/breweries'),

  getBeerServings: () => request<BeerServing[]>('/beer-servings'),
  
  getAllReviews: () => request<BarReview[]>('/bar-reviews'),
  
  getReview: (id: string) => request<BarReview | null>(`/bar-reviews/${id}`),
  
  getBeerReview: (id: string) => request<BeerReview | null>(`/beer-reviews/${id}`),
  
  getMyUserId: async (token: string) => (await request<{ user_id: string }>('/users/me', undefined, token)).user_id,
  
  createBar: (body: { 
    bar_name: string; 
    bar_address: string; 
    bar_latitude: number; 
    bar_longitude: number;
    atmosphere_id: string;
    characteristic_id: string;
    created_by: string }) =>
    post<Bar>('/bars', body),
 
 
  createReview: (body: {
    bar_id: string;
    bar_rating: number;
    bar_comment?: string;
    atmosphere_ids: string[];
    characteristic_ids: string[];
  }) => post<BarReview>('/bar-reviews', body),
  createBeer: (body: {
    beer_name: string;
    beer_abv: number;
    beer_type_id: string;
    brewery_id: string;
    beer_flavor_id: string;
    beer_is_active: boolean;
  }) => post<Beer>('/beers', body),
  // Send either an existing bar_beer_id or new_bar_beer, which adds the beer to a bar while reviewing it.
  createBeerReview: (body: {
    bar_beer_id?: string;
    new_bar_beer?: {
      bar_id: string;
      beer_id: string;
      beer_serving_id: string;
      bar_beer_size: number;
      bar_beer_price: number;
    };
    beer_rating: number;
    beer_comment?: string;
    beer_flavor_ids: string[];
  }) => post<BeerReview>('/beer-reviews', body),
};
