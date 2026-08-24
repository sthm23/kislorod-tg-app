# 🔌 API Integration Guide

## Обзор

Приложение интегрировано с бэкендом Kislorod API. Используется Telegram Mini App аутентификация через `initData`.

## 🚀 Быстрый старт

### 1. Настройка окружения

Скопируйте `.env.example` в `.env`:

```bash
cp .env.example .env
```

### 2. Конфигурация

Отредактируйте `.env`:

```env
# API Configuration
VITE_API_URL=http://localhost:4000

# Use mock data (true/false)
# Set to false to use real backend API
VITE_USE_MOCK=true
```

### 3. Переключение между Mock и Real API

**Для использования моковых данных:**
```env
VITE_USE_MOCK=true
```

**Для использования реального API:**
```env
VITE_USE_MOCK=false
```

После изменения `.env` перезапустите dev сервер:
```bash
npm run dev
```

---

## 📁 Структура проекта

```
src/
├── config/
│   └── api.ts               # API endpoints configuration
├── services/
│   ├── api.service.ts       # Main API service (интегрирован с бэкендом)
│   └── mock.data.ts         # Mock data for development
├── types/
│   ├── api.ts               # API response types, User types
│   └── order.ts             # Order types, DTOs
└── pages/
    ├── OrdersPage/          # List of orders
    ├── OrderDetailPage/     # Order details
    ├── OrderFormPage/       # Create/Edit order
    └── ReportsPage/         # Reports and statistics
```

---

## 🔑 Аутентификация

### Telegram WebApp Authentication

Все запросы к Orders API автоматически включают Telegram `initData`:

```typescript
// Автоматически добавляется в headers
Authorization: tma <telegram_init_data>
```

### Инициализация пользователя

При первом запуске приложения автоматически создается пользователь:

```typescript
import { apiService } from '@/services/api.service';

// В вашем Root компоненте
const user = await apiService.initializeUser();
```

---

## 📡 API Methods

### Orders

#### Get My Orders
```typescript
const orders = await apiService.getMyOrders();
// Returns: Order[]
```

#### Get Order by ID
```typescript
const order = await apiService.getOrderById(id);
// Returns: Order
```

#### Create Order
```typescript
const newOrder = await apiService.createOrder({
  productName: 'Кислородный баллон 50L',
  startDate: new Date().toISOString(),
  endDate: new Date('2024-12-31').toISOString(),
  pricePerDay: 1500,
  phoneNumber: '+7 (999) 123-45-67',
  location: 'Москва, ул. Ленина 15',
  status: 'ACTIVE'
});
// Returns: Order
```

#### Update Order
```typescript
const updatedOrder = await apiService.updateOrder(id, {
  status: 'CLOSED',
  endDate: new Date().toISOString()
});
// Returns: Order
```

#### Delete Order
```typescript
await apiService.deleteOrder(id);
// Returns: void
```

### Users

#### Get User by Telegram ID
```typescript
const user = await apiService.getUserByTelegramId(telegramId);
// Returns: User | null
```

#### Create User
```typescript
const user = await apiService.createUser({
  name: 'John Doe',
  username: 'johndoe',
  phone: '+1234567890',
  telegramId: '123456789',
  telegramUserId: '123456789'
});
// Returns: User
```

### Reports

#### Get Report
```typescript
const report = await apiService.getReport();
// Returns: ReportData
```

---

## 🎨 TypeScript Types

### Order Status

```typescript
export type OrderStatus = 'ACTIVE' | 'RESERVED' | 'CLOSED';

export const ORDER_STATUS = {
  ACTIVE: 'ACTIVE',
  RESERVED: 'RESERVED',
  CLOSED: 'CLOSED',
} as const;
```

### Order Interface

```typescript
export interface Order {
  id: string;                  // UUID
  productName: string;
  startDate: string;           // ISO 8601
  endDate: string | null;      // ISO 8601
  pricePerDay: number;
  phoneNumber: string;
  location: string;
  status: OrderStatus;
  userId: string;              // UUID
  createdAt: string;           // ISO 8601
  updatedAt: string;           // ISO 8601
  user?: User;                 // Populated by backend
}
```

### Create Order DTO

```typescript
export interface CreateOrderDto {
  productName: string;
  startDate: string;           // ISO 8601
  endDate?: string;            // ISO 8601, optional
  pricePerDay: number;
  phoneNumber: string;
  location: string;
  status: OrderStatus;
  userId?: string;             // Auto-set from Telegram auth
}
```

### User Interface

```typescript
export interface User {
  id: string;                  // UUID
  name: string;
  username: string;
  phone: string;
  telegramId: string;
  telegramUserId: string;
  createdAt: string;           // ISO 8601
  updatedAt: string;           // ISO 8601
  orders?: Order[];            // Populated by backend
}
```

### API Response

```typescript
export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    message: string;
    statusCode: number;
  };
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;
```

---

## ❌ Error Handling

Все методы API выбрасывают исключения при ошибках:

```typescript
try {
  const orders = await apiService.getMyOrders();
  console.log('Orders:', orders);
} catch (error) {
  console.error('Failed to fetch orders:', error.message);
  // Display error to user
}
```

### Common Errors

| Status | Error | Description |
|--------|-------|-------------|
| 400 | Bad Request | Неверные данные или валидация не прошла |
| 401 | Unauthorized | Отсутствует Telegram аутентификация |
| 404 | Not Found | Ресурс не найден |
| 500 | Internal Server Error | Ошибка сервера |

---

## 🧪 Testing

### Использование Mock Data

Для разработки и тестирования без бэкенда используйте mock данные:

```env
VITE_USE_MOCK=true
```

Mock данные находятся в `src/services/mock.data.ts`.

### Testing с Real API

1. Убедитесь, что бэкенд запущен на `http://localhost:4000`
2. Установите:
   ```env
   VITE_USE_MOCK=false
   ```
3. Перезапустите dev server

---

## 🔧 Customization

### Изменение Base URL

Отредактируйте `.env`:

```env
VITE_API_URL=https://your-api-domain.com
```

### Добавление новых endpoints

1. Обновите `src/config/api.ts`:
   ```typescript
   export const API_CONFIG = {
     baseUrl: import.meta.env.VITE_API_URL || 'http://localhost:4000',
     endpoints: {
       // ... existing endpoints
       newEndpoint: '/new-endpoint',
     },
   } as const;
   ```

2. Добавьте метод в `src/services/api.service.ts`:
   ```typescript
   async newMethod(): Promise<YourType> {
     const response = await this.request<ApiResponse<YourType>>(
       API_CONFIG.endpoints.newEndpoint
     );
     
     if (response.success) {
       return response.data;
     }
     
     throw new Error('Failed to fetch');
   }
   ```

---

## 📝 Best Practices

1. **Всегда обрабатывайте ошибки:**
   ```typescript
   try {
     const data = await apiService.someMethod();
   } catch (error) {
     // Handle error
   }
   ```

2. **Используйте типы:**
   ```typescript
   import type { Order, CreateOrderDto } from '@/types/order';
   ```

3. **Проверяйте Telegram initData:**
   ```typescript
   if (!window.Telegram?.WebApp?.initData) {
     console.warn('No Telegram data available');
   }
   ```

4. **Используйте loading states:**
   ```typescript
   const [loading, setLoading] = useState(false);
   
   const fetchData = async () => {
     setLoading(true);
     try {
       const data = await apiService.getData();
     } finally {
       setLoading(false);
     }
   };
   ```

---

## 🐛 Troubleshooting

### 401 Unauthorized

**Проблема:** Telegram authentication не работает

**Решение:**
- Убедитесь, что приложение запущено в Telegram Mini App
- Проверьте, что `window.Telegram.WebApp.initData` доступен
- Для локальной разработки используйте `VITE_USE_MOCK=true`

### CORS Errors

**Проблема:** CORS ошибки при запросах к API

**Решение:**
- Убедитесь, что backend настроен для приема запросов с вашего домена
- Проверьте настройки CORS в backend

### Mock data не обновляются

**Проблема:** Изменения в mock data не видны

**Решение:**
- Перезапустите dev server: `npm run dev`
- Очистите кэш браузера

---

## 📚 Дополнительные ресурсы

- [Telegram Mini Apps Documentation](https://core.telegram.org/bots/webapps)
- [Kislorod API Documentation](./API_DOCUMENTATION.md)
- [React Router Documentation](https://reactrouter.com/)

---

**Last Updated:** 2026-08-23  
**Version:** 1.0.0
