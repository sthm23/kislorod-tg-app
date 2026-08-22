export type OrderStatus = 'active' | 'reserved' | 'closed';

export interface Order {
  id: string;
  productName: string;
  startDate: string;
  endDate?: string;
  pricePerDay: number;
  phoneNumber: string;
  location: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateOrderDto {
  productName: string;
  startDate: string;
  endDate?: string;
  pricePerDay: number;
  phoneNumber: string;
  location: string;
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

export interface OrdersResponse {
  orders: Order[];
  total: number;
}

export interface OrderResponse {
  order: Order;
}

export interface ReportData {
  totalOrders: number;
  activeOrders: number;
  reservedOrders: number;
  closedOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
}
