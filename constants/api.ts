const RAILWAY_API_URL = 'https://beerly-backend-production.up.railway.app';

// Always the deployed backend. Set EXPO_PUBLIC_API_URL (e.g. in .env) to point at a local server instead.
export const API_URL = (process.env.EXPO_PUBLIC_API_URL || RAILWAY_API_URL).replace(/\/+$/, '');
