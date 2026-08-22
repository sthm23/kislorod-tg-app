export const API_CONFIG = {
  baseUrl: import.meta.env.VITE_API_URL || 'http://localhost:4000',
  endpoints: {
    orders: '/api/orders',
    auth: '/api/auth',
  },
} as const;
