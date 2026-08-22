import WebApp from '@twa-dev/sdk';
import { API_CONFIG } from '@/config/api';
import { storage } from '@/utils/storage';
import type {
  CreateOrderDto,
  UpdateOrderDto,
  OrdersResponse,
  OrderResponse,
  ReportData,
  Order,
} from '@/types/order';
import type { ApiResponse } from '@/types/api';
import { MOCK_ORDERS, generateMockId } from './mock.data';

// Установите в true для использования моковых данных
const USE_MOCK_DATA = true;

class ApiService {
  private baseUrl: string;
  private mockOrders: Order[] = [...MOCK_ORDERS];

  constructor() {
    this.baseUrl = API_CONFIG.baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const token = storage.getToken();
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      };

      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers,
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({
          message: 'Произошла ошибка',
          statusCode: response.status,
        }));
        return { error };
      }

      const data = await response.json();
      return { data };
    } catch (error) {
      return {
        error: {
          message: 'Ошибка сети',
          statusCode: 0,
        },
      };
    }
  }

  async authenticate(): Promise<ApiResponse<{ token: string }>> {
    if (USE_MOCK_DATA) {
      // Моковая авторизация
      const mockToken = 'mock-jwt-token-' + Date.now();
      storage.setToken(mockToken);
      return {
        data: { token: mockToken },
      };
    }

    const telegramUser = WebApp.initDataUnsafe?.user;

    if (!telegramUser) {
      return {
        error: {
          message: 'Не удалось получить данные пользователя Telegram',
          statusCode: 401,
        },
      };
    }

    const response = await this.request<{ token: string }>(
      API_CONFIG.endpoints.auth,
      {
        method: 'POST',
        body: JSON.stringify({
          telegramId: telegramUser.id,
          firstName: telegramUser.first_name,
          lastName: telegramUser.last_name,
          username: telegramUser.username,
        }),
      }
    );

    if (response.data?.token) {
      storage.setToken(response.data.token);
    }

    return response;
  }

  async getOrders(): Promise<ApiResponse<OrdersResponse>> {
    if (USE_MOCK_DATA) {
      // Имитация задержки сети
      await new Promise((resolve) => setTimeout(resolve, 500));
      return {
        data: {
          orders: this.mockOrders,
          total: this.mockOrders.length,
        },
      };
    }
    return this.request<OrdersResponse>(API_CONFIG.endpoints.orders);
  }

  async getOrderById(id: string): Promise<ApiResponse<OrderResponse>> {
    if (USE_MOCK_DATA) {
      await new Promise((resolve) => setTimeout(resolve, 300));
      const order = this.mockOrders.find((o) => o.id === id);
      if (!order) {
        return {
          error: {
            message: 'Заказ не найден',
            statusCode: 404,
          },
        };
      }
      return { data: { order } };
    }
    return this.request<OrderResponse>(`${API_CONFIG.endpoints.orders}/${id}`);
  }

  async createOrder(data: CreateOrderDto): Promise<ApiResponse<OrderResponse>> {
    if (USE_MOCK_DATA) {
      await new Promise((resolve) => setTimeout(resolve, 500));
      const newOrder: Order = {
        id: generateMockId(),
        ...data,
        status: 'active',
        createdAt: new Date().toISOString(),
      };
      this.mockOrders.unshift(newOrder);
      return { data: { order: newOrder } };
    }
    return this.request<OrderResponse>(API_CONFIG.endpoints.orders, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateOrder(
    id: string,
    data: UpdateOrderDto
  ): Promise<ApiResponse<OrderResponse>> {
    if (USE_MOCK_DATA) {
      await new Promise((resolve) => setTimeout(resolve, 400));
      const index = this.mockOrders.findIndex((o) => o.id === id);
      if (index === -1) {
        return {
          error: {
            message: 'Заказ не найден',
            statusCode: 404,
          },
        };
      }
      const updatedOrder: Order = {
        ...this.mockOrders[index],
        ...data,
        updatedAt: new Date().toISOString(),
      };
      this.mockOrders[index] = updatedOrder;
      return { data: { order: updatedOrder } };
    }
    return this.request<OrderResponse>(`${API_CONFIG.endpoints.orders}/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deleteOrder(id: string): Promise<ApiResponse<void>> {
    if (USE_MOCK_DATA) {
      await new Promise((resolve) => setTimeout(resolve, 300));
      const index = this.mockOrders.findIndex((o) => o.id === id);
      if (index === -1) {
        return {
          error: {
            message: 'Заказ не найден',
            statusCode: 404,
          },
        };
      }
      this.mockOrders.splice(index, 1);
      return { data: undefined };
    }
    return this.request<void>(`${API_CONFIG.endpoints.orders}/${id}`, {
      method: 'DELETE',
    });
  }

  async getReport(): Promise<ApiResponse<ReportData>> {
    if (USE_MOCK_DATA) {
      await new Promise((resolve) => setTimeout(resolve, 600));

      // Пересчитаем реальную статистику на основе текущих моковых данных
      const totalOrders = this.mockOrders.length;
      const activeOrders = this.mockOrders.filter((o) => o.status === 'active').length;
      const reservedOrders = this.mockOrders.filter((o) => o.status === 'reserved').length;
      const closedOrders = this.mockOrders.filter((o) => o.status === 'closed').length;

      // Рассчитываем выручку для закрытых заказов
      const totalRevenue = this.mockOrders
        .filter((o) => o.status === 'closed' && o.endDate)
        .reduce((sum, order) => {
          const days = Math.ceil(
            (new Date(order.endDate!).getTime() - new Date(order.startDate).getTime()) /
              (1000 * 60 * 60 * 24)
          );
          return sum + days * order.pricePerDay;
        }, 0);

      const averageOrderValue = closedOrders > 0 ? totalRevenue / closedOrders : 0;

      return {
        data: {
          totalOrders,
          activeOrders,
          reservedOrders,
          closedOrders,
          totalRevenue,
          averageOrderValue,
        },
      };
    }
    return this.request<ReportData>(`${API_CONFIG.endpoints.orders}/report`);
  }
}

export const apiService = new ApiService();
