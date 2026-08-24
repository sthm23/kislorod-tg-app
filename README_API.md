# 🚀 Kislorod Mini App - API Integration

Telegram Mini App для управления заказами кислородного оборудования с полной интеграцией бэкенда.

---

## ✨ Что реализовано

### ✅ Backend Integration
- [x] Полная интеграция с Kislorod API
- [x] Telegram WebApp аутентификация через `initData`
- [x] CRUD операции для заказов (Orders)
- [x] Работа с пользователями (Users)
- [x] Генерация отчетов (Reports)
- [x] TypeScript типы для всех API endpoints
- [x] Обработка ошибок и валидация

### ✅ Обновленные типы
```typescript
// Order Status (UPPERCASE как в бэкенде)
type OrderStatus = 'ACTIVE' | 'RESERVED' | 'CLOSED';

// Order с userId
interface Order {
  id: string;
  productName: string;
  startDate: string;
  endDate: string | null;
  pricePerDay: number;
  phoneNumber: string;
  location: string;
  status: OrderStatus;
  userId: string;  // ← Новое поле
  createdAt: string;
  updatedAt: string;
  user?: User;     // ← Опционально загружается с бэкенда
}

// User types
interface User {
  id: string;
  name: string;
  username: string;
  phone: string;
  telegramId: string;
  telegramUserId: string;
  createdAt: string;
  updatedAt: string;
}
```

### ✅ API Service
- Автоматическая Telegram аутентификация
- Методы для Orders: `getMyOrders()`, `getOrderById()`, `createOrder()`, `updateOrder()`, `deleteOrder()`
- Методы для Users: `getUserByTelegramId()`, `createUser()`, `initializeUser()`
- Метод для Reports: `getReport()`

### ✅ React Hooks
```typescript
// Работа со списком заказов
const { orders, loading, error, createOrder, updateOrder, deleteOrder, refresh } = useOrders();

// Работа с одним заказом
const { order, loading, error, updateOrder, deleteOrder, refresh } = useOrder(id);

// Отчеты
const { report, loading, error, refresh } = useReport();
```

### ✅ Обновленные страницы
- **OrdersPage** - список заказов с фильтрацией по статусу
- **OrderDetailPage** - детальная информация о заказе
- **OrderFormPage** - создание и редактирование заказа
- **ReportsPage** - статистика и отчеты

---

## 🚀 Быстрый старт

### 1. Установка

```bash
npm install
```

### 2. Конфигурация

Создайте `.env` файл:

```env
# API URL
VITE_API_URL=http://localhost:4000
```

### 3. Запуск бэкенда

Убедитесь что backend запущен на `http://localhost:4000`

### 4. Запуск приложения

```bash
# Development
npm run dev

# Production build
npm run build
```

---

## 📁 Структура проекта

```
src/
├── config/
│   └── api.ts                    # API endpoints
├── services/
│   └── api.service.ts            # API client
├── types/
│   ├── api.ts                    # API types, User types
│   └── order.ts                  # Order types, DTOs
├── hooks/
│   ├── useOrders.ts              # Orders hook
│   ├── useOrder.ts               # Single order hook
│   └── useReport.ts              # Report hook
├── pages/
│   ├── OrdersPage/               # Orders list
│   ├── OrderDetailPage/          # Order details
│   ├── OrderFormPage/            # Create/Edit order
│   └── ReportsPage/              # Reports
└── vite-env.d.ts                 # TypeScript declarations
```

---

## 📖 Документация

### Основные файлы

1. **[BACKEND_INTEGRATION.md](./BACKEND_INTEGRATION.md)**
   - Быстрый старт интеграции
   - Что изменилось в коде
   - Миграция существующего кода
   - Troubleshooting

2. **[API_INTEGRATION.md](./API_INTEGRATION.md)**
   - Полная документация API
   - Все endpoints и методы
   - TypeScript типы
   - Error handling
   - Best practices

3. **[EXAMPLES.md](./EXAMPLES.md)**
   - Примеры кода
   - Использование hooks
   - Использование API service
   - TypeScript примеры

### Backend API документация

- Base URL: `http://localhost:4000`
- Authentication: `Authorization: tma <telegram_init_data>`

**Endpoints:**
- `GET /orders` - все заказы
- `GET /orders/my` - мои заказы
- `GET /orders/:id` - заказ по ID
- `POST /orders` - создать заказ
- `PATCH /orders/:id` - обновить заказ
- `DELETE /orders/:id` - удалить заказ

---

## 💻 Примеры использования

### С React Hooks

```typescript
import { useOrders } from '@/hooks';

function OrdersPage() {
  const { orders, loading, error, createOrder } = useOrders();

  if (loading) return <Spinner />;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {orders.map(order => (
        <div key={order.id}>
          {order.productName} - {order.status}
        </div>
      ))}
    </div>
  );
}
```

### Напрямую с API Service

```typescript
import { apiService } from '@/services/api.service';
import { ORDER_STATUS } from '@/types/order';

async function createOrder() {
  try {
    const order = await apiService.createOrder({
      productName: 'Oxygen Tank 50L',
      startDate: new Date().toISOString(),
      pricePerDay: 1500,
      phoneNumber: '+7 999 123 45 67',
      location: 'Moscow, Russia',
      status: ORDER_STATUS.ACTIVE,
    });
    
    console.log('Order created:', order);
  } catch (error) {
    console.error('Failed:', error);
  }
}
```

---

## 🔑 Аутентификация

### Telegram WebApp

Автоматическая аутентификация через Telegram:

```typescript
// Автоматически добавляется в каждый запрос
Authorization: tma <telegram_init_data>
```

### Инициализация пользователя

```typescript
import { apiService } from '@/services/api.service';

// При первом запуске
const user = await apiService.initializeUser();
// Создает пользователя если не существует
// Возвращает существующего пользователя
```

---

## 🧪 Тестирование

### Build проверка

```bash
# TypeScript type check + build
npm run build
```

### Lint проверка

```bash
npm run lint
```

---

## ❌ Troubleshooting

### 401 Unauthorized

**Проблема:** Не работает Telegram auth

**Решение:**
- Убедитесь что приложение запущено в Telegram Mini App environment
- Проверьте что `window.Telegram.WebApp.initData` доступен
- Для локальной разработки вне Telegram потребуется настроить mock initData

### Не подключается к API

**Проблема:** Ошибки сети или CORS

**Решение:**
1. Проверьте что бэкенд запущен: `http://localhost:4000/health`
2. Проверьте `VITE_API_URL` в `.env`
3. Убедитесь что CORS настроен на бэкенде

### Network Error

**Проблема:** Не удается подключиться к серверу

**Решение:**
```bash
# Проверьте что backend запущен
curl http://localhost:4000/health

# Должен вернуть:
# {"status":"ok","timestamp":"..."}
```

---

## 📦 API Response Format

### Success Response

```json
{
  "success": true,
  "data": {
    // ... order or user data
  }
}
```

### Error Response

```json
{
  "success": false,
  "error": {
    "message": "Error description",
    "statusCode": 400
  }
}
```

---

## 🎨 Status Colors

```typescript
const statusColors = {
  ACTIVE: '#34D399',    // Green
  RESERVED: '#60A5FA',  // Blue
  CLOSED: '#94A3B8',    // Gray
};
```

---

## 📝 Checklist для продакшена

- [ ] `.env` настроен с production URL
- [ ] Backend API доступен
- [ ] CORS настроен на backend
- [ ] Telegram Mini App зарегистрирован
- [ ] Проверены все CRUD операции
- [ ] Проверена аутентификация
- [ ] Проверены отчеты
- [ ] Build проходит без ошибок: `npm run build`
- [ ] Lint проходит: `npm run lint`

---

## 🔗 Полезные ссылки

- [Telegram Mini Apps](https://core.telegram.org/bots/webapps)
- [Telegram UI Kit](https://github.com/Telegram-Mini-Apps/telegram-ui)
- [React Router](https://reactrouter.com/)
- [Vite](https://vitejs.dev/)

---

## 📞 Поддержка

При возникновении проблем:

1. Проверьте [BACKEND_INTEGRATION.md](./BACKEND_INTEGRATION.md) - Troubleshooting секция
2. Посмотрите [EXAMPLES.md](./EXAMPLES.md) для примеров кода
3. Изучите [API_INTEGRATION.md](./API_INTEGRATION.md) для деталей API

---

## 📋 Changelog

### v1.1.0 (2026-08-23)

**🗑️ Breaking Changes:**
- Удалены моковые данные (mock.data.ts)
- Удалена переменная `VITE_USE_MOCK`
- Приложение теперь работает только с реальным API

**✨ Features:**
- Полная интеграция с Kislorod Backend API
- Telegram WebApp аутентификация
- React hooks для удобной работы с API
- TypeScript типы для всех endpoints

**🔧 Changes:**
- Order status изменен на UPPERCASE (`ACTIVE`, `RESERVED`, `CLOSED`)
- Добавлено поле `userId` в Order
- API теперь возвращает данные напрямую (без `response.data` обертки)
- Обновлена обработка ошибок (try/catch вместо `response.error`)

**📚 Documentation:**
- BACKEND_INTEGRATION.md - быстрый старт
- API_INTEGRATION.md - полная документация
- EXAMPLES.md - примеры кода

---

**Version:** 1.1.0  
**Last Updated:** 2026-08-23  
**Status:** ✅ Production Ready
