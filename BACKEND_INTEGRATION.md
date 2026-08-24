# 🔌 Backend Integration - Quick Start

## ⚡ Быстрое подключение к бэкенду

### 1. Установка зависимостей

```bash
npm install
```

### 2. Настройка .env

Скопируйте `.env.example` в `.env`:

```bash
cp .env.example .env
```

Отредактируйте `.env`:

```env
# Backend API URL
VITE_API_URL=http://localhost:4000
```

### 3. Запуск бэкенда

Убедитесь что backend запущен на `http://localhost:4000`

Проверка:
```bash
curl http://localhost:4000/health
# Должен вернуть: {"status":"ok","timestamp":"..."}
```

### 4. Запуск приложения

```bash
npm run dev
```

---

## 🎯 Что изменилось

### ✅ Обновлены типы

**Статусы заказов изменены на UPPERCASE:**
```typescript
// Старое
type OrderStatus = 'active' | 'reserved' | 'closed';

// Новое
type OrderStatus = 'ACTIVE' | 'RESERVED' | 'CLOSED';
```

**Добавлен Order.userId:**
```typescript
interface Order {
  // ...
  userId: string;  // UUID пользователя
  user?: User;     // Опционально, загружается с бэкенда
}
```

**Новые типы для пользователей:**
```typescript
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

### ✅ Обновлен API Service

**Новая аутентификация через Telegram:**
```typescript
// Автоматически добавляется в каждый запрос
Authorization: tma <telegram_init_data>
```

**Упрощенные методы (без response.data обертки):**
```typescript
// Старое
const response = await apiService.getOrders();
if (response.data) {
  setOrders(response.data.orders);
}

// Новое
const orders = await apiService.getMyOrders();
setOrders(orders);
```

**Новый метод для инициализации пользователя:**
```typescript
const user = await apiService.initializeUser();
```

### ✅ Обновлены страницы

- **OrdersPage** - теперь использует `getMyOrders()`
- **OrderDetailPage** - обновлена обработка статусов
- **OrderFormPage** - добавлен `status: 'ACTIVE'` при создании
- **ReportsPage** - обновлена обработка ошибок

### ✅ Удалены моковые данные

**Удалено:**
- ❌ `src/services/mock.data.ts`
- ❌ `VITE_USE_MOCK` переменная окружения
- ❌ Вся логика переключения между mock и real API

**Теперь:**
- ✅ Приложение работает только с реальным API
- ✅ Для локальной разработки нужен запущенный backend

---

## 📁 Новые файлы

### React Hooks

**useOrders.ts** - хук для работы с заказами:
```typescript
import { useOrders } from '@/hooks';

function MyComponent() {
  const { orders, loading, error, createOrder, updateOrder, deleteOrder, refresh } = useOrders();
  
  // Use orders...
}
```

**useOrder.ts** - хук для одного заказа:
```typescript
import { useOrder } from '@/hooks';

function OrderDetail({ id }: { id: string }) {
  const { order, loading, error, updateOrder, deleteOrder, refresh } = useOrder(id);
  
  // Use order...
}
```

**useReport.ts** - хук для отчетов:
```typescript
import { useReport } from '@/hooks';

function Reports() {
  const { report, loading, error, refresh } = useReport();
  
  // Use report...
}
```

---

## 🔄 Миграция существующего кода

### Обновление статусов

```typescript
// Замените все lowercase статусы на UPPERCASE

// Старое
order.status === 'active'
status: 'closed'

// Новое
order.status === 'ACTIVE'
status: 'CLOSED'
```

### Обновление API вызовов

```typescript
// Старое
const response = await apiService.getOrders();
if (response.data) {
  setOrders(response.data.orders);
}

// Новое
try {
  const orders = await apiService.getMyOrders();
  setOrders(orders);
} catch (error) {
  console.error('Error:', error);
}
```

---

## 🧪 Тестирование

### Проверка подключения к API

```bash
# 1. Проверьте health endpoint
curl http://localhost:4000/health

# 2. Запустите приложение
npm run dev

# 3. Откройте в браузере
# http://localhost:5173
```

### Проверка build

```bash
npm run build
```

---

## 🐛 Решение проблем

### 401 Unauthorized

**Причина:** Отсутствует Telegram initData

**Решение:**
- Запускайте приложение в Telegram Mini App
- Или настройте mock initData для локальной разработки

**Временный workaround для локальной разработки:**

Добавьте в `src/services/api.service.ts`:
```typescript
private getTelegramInitData(): string | null {
  // Для локальной разработки вне Telegram
  if (process.env.NODE_ENV === 'development') {
    return 'mock_init_data_for_dev';
  }
  
  if (typeof window !== 'undefined' && window.Telegram?.WebApp?.initData) {
    return window.Telegram.WebApp.initData;
  }
  return null;
}
```

### Backend не запущен

**Симптомы:**
- Network Error
- Connection refused
- Timeout errors

**Решение:**
```bash
# Проверьте что backend запущен
curl http://localhost:4000/health

# Если не запущен - запустите backend
cd ../backend
npm run start
```

### CORS ошибки

**Причина:** Backend не настроен для CORS

**Решение:**
- Убедитесь что backend разрешает requests с `http://localhost:5173`
- Для development обычно нужно добавить в backend:
  ```javascript
  app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
  }));
  ```

### Ошибки TypeScript после обновления

**Решение:**
```bash
# Очистите кэш
rm -rf node_modules
rm package-lock.json

# Переустановите зависимости
npm install

# Проверьте типы
npm run build
```

---

## 📚 Документация

- **[API_INTEGRATION.md](./API_INTEGRATION.md)** - полная документация по API
- **[EXAMPLES.md](./EXAMPLES.md)** - примеры кода
- **[README_API.md](./README_API.md)** - обзор интеграции

---

## ✅ Checklist для интеграции

- [ ] Установлены зависимости (`npm install`)
- [ ] Создан `.env` файл
- [ ] Настроена переменная `VITE_API_URL`
- [ ] Бэкенд запущен на указанном URL
- [ ] Health check проходит: `curl http://localhost:4000/health`
- [ ] Приложение запущено (`npm run dev`)
- [ ] Проверена работа создания заказа
- [ ] Проверена работа редактирования заказа
- [ ] Проверена работа удаления заказа
- [ ] Проверены отчеты
- [ ] Build проходит: `npm run build`

---

## 🚀 Следующие шаги

1. **Разработка:** Запустите backend и frontend, начните работу
2. **Тестирование:** Проверьте все CRUD операции
3. **Telegram интеграция:** Настройте Mini App в Telegram Bot
4. **Продакшн:** Деплой backend и frontend на серверы

---

**Готово! Приложение интегрировано с бэкендом.**

Для деталей см. [API_INTEGRATION.md](./API_INTEGRATION.md)
