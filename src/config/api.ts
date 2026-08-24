export const API_CONFIG = {
  baseUrl: import.meta.env.VITE_API_URL || 'http://localhost:4000',
  endpoints: {
    // Order endpoints
    orders: '/orders',
    myOrders: '/orders/my',
    orderById: (id: string) => `/orders/${id}`,

    // User endpoints
    users: '/users',
    userById: (id: string) => `/users/${id}`,
    userByTelegramId: (telegramId: string) => `/users/telegram/${telegramId}`,

    // Health check
    health: '/health',
  },
} as const;
