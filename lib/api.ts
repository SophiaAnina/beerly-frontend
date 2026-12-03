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

export type NewBarReview = {
  user_id: string;
  bar_id: string;
  bar_rating: number;
  bar_comment?: string;
  atmosphere_ids: string[];
  characteristic_ids: string[];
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
  getAtmospheres: () => request<Atmosphere[]>('/atmospheres'),
  getCharacteristics: () => request<Characteristic[]>('/characteristics'),
  getReview: (id: string) => request<BarReview | null>(`/bar-reviews/${id}`),
  createReview: (review: NewBarReview) =>
    request<BarReview>('/bar-reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(review),
    }),
  getMyUserId: async (token: string) =>
    (await request<{ user_id: string }>('/users/me', { headers: { Authorization: `Bearer ${token}` } })).user_id,
};
