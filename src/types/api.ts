// ============================================
// API Response Types
// ============================================

export interface ApiError {
  message: string;
  statusCode: number;
  stack?: string;
  details?: any;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  error: ApiError;
}

export interface ValidationErrorResponse {
  errors: string[];
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

// ============================================
// User Types
// ============================================

export interface User {
  id: string;
  name: string;
  username: string;
  phone: string;
  telegramId: string;
  telegramUserId: string;
  createdAt: string;
  updatedAt: string;
  orders?: Order[];
}

export interface CreateUserDto {
  name: string;
  username: string;
  phone: string;
  telegramId: string;
  telegramUserId: string;
}

export interface UpdateUserDto {
  name?: string;
  username?: string;
  phone?: string;
}

// ============================================
// Order Types (re-export for convenience)
// ============================================

import type { Order } from './order';

// ============================================
// Health Check
// ============================================

export interface HealthCheckResponse {
  status: 'ok';
  timestamp: string;
}

// ============================================
// Telegram Types
// ============================================

export interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  language_code?: string;
}
