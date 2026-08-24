import type { User } from './api';

// ============================================
// Order Status
// ============================================

export type OrderStatus = 'ACTIVE' | 'RESERVED' | 'CLOSED';

export const ORDER_STATUS = {
  ACTIVE: 'ACTIVE',
  RESERVED: 'RESERVED',
  CLOSED: 'CLOSED',
} as const;

// ============================================
// Order Interface
// ============================================

export interface Order {
  id: string;
  productName: string;
  startDate: string;
  endDate: string | null;
  pricePerDay: number;
  phoneNumber: string;
  location: string;
  status: OrderStatus;
  userId: string;
  createdAt: string;
  updatedAt: string;
  user?: User;
}

// ============================================
// Order DTOs
// ============================================

export interface CreateOrderDto {
  productName: string;
  startDate: string;
  endDate?: string;
  pricePerDay: number;
  phoneNumber: string;
  location: string;
  status: OrderStatus;
  userId?: string; // Auto-set from Telegram auth
}

export interface UpdateOrderDto {
  productName?: string;
  startDate?: string;
  endDate?: string;
  pricePerDay?: number;
  phoneNumber?: string;
  location?: string;
  status?: OrderStatus;
}

// ============================================
// Legacy Response Types (for compatibility)
// ============================================

export interface OrdersResponse {
  orders: Order[];
  total: number;
}

export interface OrderResponse {
  order: Order;
}

// ============================================
// Report Data
// ============================================

export interface ReportData {
  totalOrders: number;
  activeOrders: number;
  reservedOrders: number;
  closedOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
}
