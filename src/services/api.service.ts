import WebApp from '@twa-dev/sdk';
import { API_CONFIG } from '@/config/api';
import type {
  CreateOrderDto,
  UpdateOrderDto,
  Order,
  ReportData,
} from '@/types/order';
import type {
  ApiResponse,
  User,
  CreateUserDto,
  UpdateUserDto,
  HealthCheckResponse,
} from '@/types/api';

class ApiService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = API_CONFIG.baseUrl;
  }

  /**
   * Get Telegram initData for authentication
   */
  private getTelegramInitData(): string | null {
    if (typeof window !== 'undefined' && window.Telegram?.WebApp?.initData) {
      return window.Telegram.WebApp.initData;
    }
    return null;
  }

  /**
   * Make authenticated request to backend
   */
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    // Add Telegram authentication
    const initData = this.getTelegramInitData();
    if (initData) {
      headers['Authorization'] = `tma ${initData}`;
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    // Handle 204 No Content
    if (response.status === 204) {
      return null as T;
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({
        success: false,
        error: {
          message: 'Unknown error',
          statusCode: response.status,
        },
      }));

      // Handle validation errors
      if (error.errors) {
        throw new Error(error.errors.join(', '));
      }

      throw new Error(error.error?.message || error.message || 'Request failed');
    }

    return response.json();
  }

  // ============================================
  // Order Methods
  // ============================================

  /**
   * Get all orders (requires Telegram auth)
   */
  async getOrders(): Promise<Order[]> {
    const response = await this.request<ApiResponse<Order[]>>(
      API_CONFIG.endpoints.orders
    );

    if (response.success) {
      return response.data;
    }

    throw new Error('Failed to fetch orders');
  }

  /**
   * Get current user's orders (requires Telegram auth)
   */
  async getMyOrders(): Promise<Order[]> {
    const response = await this.request<ApiResponse<Order[]>>(
      API_CONFIG.endpoints.myOrders
    );

    if (response.success) {
      return response.data;
    }

    throw new Error('Failed to fetch my orders');
  }

  /**
   * Get order by ID (requires Telegram auth)
   */
  async getOrderById(id: string): Promise<Order> {
    const response = await this.request<ApiResponse<Order>>(
      API_CONFIG.endpoints.orderById(id)
    );

    if (response.success) {
      return response.data;
    }

    throw new Error('Failed to fetch order');
  }

  /**
   * Create new order (requires Telegram auth)
   */
  async createOrder(data: CreateOrderDto): Promise<Order> {
    const response = await this.request<ApiResponse<Order>>(
      API_CONFIG.endpoints.orders,
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );

    if (response.success) {
      return response.data;
    }

    throw new Error('Failed to create order');
  }

  /**
   * Update existing order (requires Telegram auth)
   */
  async updateOrder(id: string, data: UpdateOrderDto): Promise<Order> {
    const response = await this.request<ApiResponse<Order>>(
      API_CONFIG.endpoints.orderById(id),
      {
        method: 'PATCH',
        body: JSON.stringify(data),
      }
    );

    if (response.success) {
      return response.data;
    }

    throw new Error('Failed to update order');
  }

  /**
   * Delete order (requires Telegram auth)
   */
  async deleteOrder(id: string): Promise<void> {
    await this.request<void>(API_CONFIG.endpoints.orderById(id), {
      method: 'DELETE',
    });
  }

  // ============================================
  // User Methods
  // ============================================

  /**
   * Get all users
   */
  async getUsers(): Promise<User[]> {
    const response = await this.request<ApiResponse<User[]>>(
      API_CONFIG.endpoints.users
    );

    if (response.success) {
      return response.data;
    }

    throw new Error('Failed to fetch users');
  }

  /**
   * Get user by ID
   */
  async getUserById(id: string): Promise<User> {
    const response = await this.request<ApiResponse<User>>(
      API_CONFIG.endpoints.userById(id)
    );

    if (response.success) {
      return response.data;
    }

    throw new Error('Failed to fetch user');
  }

  /**
   * Get user by Telegram ID
   */
  async getUserByTelegramId(telegramId: string): Promise<User | null> {
    try {
      const response = await this.request<ApiResponse<User>>(
        API_CONFIG.endpoints.userByTelegramId(telegramId)
      );

      if (response.success) {
        return response.data;
      }

      return null;
    } catch (error) {
      // User not found
      return null;
    }
  }

  /**
   * Create new user
   */
  async createUser(data: CreateUserDto): Promise<User> {
    const response = await this.request<ApiResponse<User>>(
      API_CONFIG.endpoints.users,
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );

    if (response.success) {
      return response.data;
    }

    throw new Error('Failed to create user');
  }

  /**
   * Update user
   */
  async updateUser(id: string, data: UpdateUserDto): Promise<User> {
    const response = await this.request<ApiResponse<User>>(
      API_CONFIG.endpoints.userById(id),
      {
        method: 'PATCH',
        body: JSON.stringify(data),
      }
    );

    if (response.success) {
      return response.data;
    }

    throw new Error('Failed to update user');
  }

  /**
   * Delete user
   */
  async deleteUser(id: string): Promise<void> {
    await this.request<void>(API_CONFIG.endpoints.userById(id), {
      method: 'DELETE',
    });
  }

  // ============================================
  // Helper Methods
  // ============================================

  /**
   * Initialize user from Telegram WebApp
   * Creates user if not exists, returns existing user otherwise
   */
  async initializeUser(): Promise<User | null> {
    const telegramUser = WebApp.initDataUnsafe?.user;
    if (!telegramUser) {
      console.warn('No Telegram user data available');
      return null;
    }

    const telegramId = String(telegramUser.id);

    // Check if user already exists
    const existingUser = await this.getUserByTelegramId(telegramId);
    if (existingUser) {
      return existingUser;
    }

    // Create new user
    const userData: CreateUserDto = {
      name: `${telegramUser.first_name} ${telegramUser.last_name || ''}`.trim(),
      username: telegramUser.username || `user${telegramId}`,
      phone: '', // Will be filled later
      telegramId,
      telegramUserId: telegramId,
    };

    try {
      return await this.createUser(userData);
    } catch (error) {
      console.error('Failed to create user:', error);
      return null;
    }
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<HealthCheckResponse> {
    return this.request<HealthCheckResponse>(API_CONFIG.endpoints.health);
  }

  /**
   * Calculate report data from orders
   */
  async getReport(): Promise<ReportData> {
    // Get orders and calculate report
    const orders = await this.getMyOrders();

    const totalOrders = orders.length;
    const activeOrders = orders.filter((o) => o.status === 'ACTIVE').length;
    const reservedOrders = orders.filter((o) => o.status === 'RESERVED').length;
    const closedOrders = orders.filter((o) => o.status === 'CLOSED').length;

    const totalRevenue = orders
      .filter((o) => o.status === 'CLOSED' && o.endDate)
      .reduce((sum, order) => {
        const days = Math.ceil(
          (new Date(order.endDate!).getTime() - new Date(order.startDate).getTime()) /
            (1000 * 60 * 60 * 24)
        );
        return sum + days * order.pricePerDay;
      }, 0);

    const averageOrderValue = closedOrders > 0 ? totalRevenue / closedOrders : 0;

    return {
      totalOrders,
      activeOrders,
      reservedOrders,
      closedOrders,
      totalRevenue,
      averageOrderValue,
    };
  }
}

export const apiService = new ApiService();
