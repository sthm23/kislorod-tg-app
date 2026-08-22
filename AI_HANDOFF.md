# 🤖 AI Development Handoff Document

**Проект**: Kislorod Rental - Telegram Mini App  
**Дата создания**: 21 августа 2026  
**Статус**: ✅ MVP готов, требуется интеграция с бэкендом  
**Стек**: React 18 + TypeScript + Vite + Telegram Mini Apps SDK

---

## 📋 Оглавление

1. [Обзор проекта](#обзор-проекта)
2. [Что было сделано](#что-было-сделано)
3. [Архитектура приложения](#архитектура-приложения)
4. [Структура файлов](#структура-файлов)
5. [API интеграция](#api-интеграция)
6. [Дизайн-система](#дизайн-система)
7. [Важные детали реализации](#важные-детали-реализации)
8. [Что нужно доделать](#что-нужно-доделать)
9. [Частые проблемы и решения](#частые-проблемы-и-решения)
10. [Команды для работы](#команды-для-работы)

---

## 🎯 Обзор проекта

### Назначение
Telegram Mini App для управления арендой товаров сотрудниками компании Kislorod.

### Бизнес-логика
1. Сотрудник запускает Telegram бота
2. Бот запрашивает номер телефона и ФИО (это делает бэкенд)
3. Открывается Mini App с 3 основными функциями:
   - **Создание заказа**: название, даты, цена, телефон, локация
   - **Управление заказами**: просмотр, редактирование, закрытие
   - **Отчёты**: статистика и выручка

### Ключевые особенности
- Авторизация через Telegram User ID + JWT токен
- Все данные хранятся на бэкенде (REST API)
- Статусы заказов: `active`, `reserved`, `closed`
- Автоматический расчёт выручки при закрытии заказа

---

## ✅ Что было сделано

### 1. Удалено из шаблона
- ❌ `@tonconnect/ui-react` - пакет TON Connect (не нужен для проекта)
- ❌ `src/pages/TONConnectPage/` - страница с криптокошельком
- ❌ `src/pages/InitDataPage/` - демо-страница
- ❌ `src/pages/LaunchParamsPage/` - демо-страница
- ❌ `src/pages/ThemeParamsPage/` - демо-страница

### 2. Создана TypeScript инфраструктура

**`src/types/order.ts`** - основные типы данных:
```typescript
type OrderStatus = 'active' | 'reserved' | 'closed'

interface Order {
  id: string
  productName: string
  startDate: string
  endDate?: string
  pricePerDay: number
  phoneNumber: string
  location: string
  status: OrderStatus
  createdAt: string
  updatedAt?: string
}

interface CreateOrderDto { /* поля для создания */ }
interface UpdateOrderDto { /* поля для обновления */ }
interface OrdersResponse { orders: Order[], total: number }
interface ReportData { /* статистика */ }
```

**`src/types/api.ts`** - типы для API:
```typescript
interface ApiError { message: string, statusCode: number }
interface ApiResponse<T> { data?: T, error?: ApiError }
interface TelegramUser { /* данные из Telegram */ }
```

### 3. Реализован API клиент

**`src/services/api.service.ts`** - центральный сервис для работы с API:

```typescript
class ApiService {
  // Авторизация через Telegram User ID
  authenticate() → Promise<{ token: string }>
  
  // CRUD для заказов
  getOrders() → Promise<OrdersResponse>
  getOrderById(id) → Promise<Order>
  createOrder(data) → Promise<Order>
  updateOrder(id, data) → Promise<Order>
  deleteOrder(id) → Promise<void>
  
  // Отчёты
  getReport() → Promise<ReportData>
}
```

**Как работает авторизация:**
1. При запуске получаем `WebApp.initDataUnsafe.user` (Telegram User ID)
2. Отправляем на бэкенд `POST /api/auth` с телеграм данными
3. Получаем JWT токен
4. Сохраняем в localStorage через `storage.setToken()`
5. Все последующие запросы идут с заголовком `Authorization: Bearer <token>`

**`src/utils/storage.ts`** - работа с токеном:
```typescript
storage.getToken() // получить токен из localStorage
storage.setToken(token) // сохранить токен
storage.removeToken() // удалить токен
storage.hasToken() // проверка наличия
```

**`src/config/api.ts`** - конфигурация:
```typescript
API_CONFIG = {
  baseUrl: process.env.VITE_API_URL || 'http://localhost:4000',
  endpoints: {
    orders: '/api/orders',
    auth: '/api/auth',
  }
}
```

### 4. Созданы все страницы

#### **A) IndexPage** (`src/pages/IndexPage/IndexPage.tsx`)
- Главная страница с навигацией
- 3 кнопки: Заказы, Новый заказ, Отчёты
- Использует `useNavigate()` из react-router-dom

#### **B) OrdersPage** (`src/pages/OrdersPage/OrdersPage.tsx`)
**Функциональность:**
- Загрузка списка заказов через `apiService.getOrders()`
- Фильтрация по статусам: Все / Активные / Броня / Закрытые
- Компонент `Segmented` для переключения фильтров
- Отображение карточек заказов с бейджами статусов
- Расчёт выручки для закрытых заказов
- Кнопка "Создать новый заказ"

**Важные детали:**
- Используется `useState` для фильтра и данных
- `useEffect` загружает данные при монтировании
- Функция `formatDate()` форматирует даты в русском формате
- Функция `calculateRevenue()` считает выручку по дням аренды

#### **C) OrderDetailPage** (`src/pages/OrderDetailPage/OrderDetailPage.tsx`)
**Функциональность:**
- Просмотр деталей одного заказа
- Кнопка "Редактировать" (переход на `/orders/:id/edit`)
- Кнопка "Закрыть заказ" - обновляет статус + устанавливает endDate
- Расчёт и отображение выручки для закрытых заказов

**Важно:**
- ID заказа берётся из URL через `useParams()`
- При закрытии заказа вызывается:
  ```typescript
  apiService.updateOrder(id, {
    status: 'closed',
    endDate: new Date().toISOString()
  })
  ```

#### **D) OrderFormPage** (`src/pages/OrderFormPage/OrderFormPage.tsx`)
**Функциональность:**
- Универсальная форма для создания И редактирования
- Определяет режим по наличию `id` в URL
- Валидация обязательных полей
- Форматирование дат для API (ISO string)

**Поля формы:**
```typescript
{
  productName: string      // обязательное
  phoneNumber: string      // обязательное
  location: string         // обязательное
  startDate: string        // обязательное (date input)
  endDate: string          // необязательное (date input)
  pricePerDay: number      // обязательное, > 0
}
```

**Логика работы:**
```typescript
// Режим редактирования
if (id) {
  loadOrder(id) // загружает данные и заполняет форму
  updateOrder(id, formData) // сохраняет изменения
}
// Режим создания
else {
  createOrder(formData) // создаёт новый заказ
}
```

#### **E) ReportsPage** (`src/pages/ReportsPage/ReportsPage.tsx`)
**Функциональность:**
- Загрузка отчёта через `apiService.getReport()`
- Отображение общей выручки (большими цифрами)
- Отображение среднего чека
- Статистика по статусам с процентами
- Кнопка "Обновить отчёт"

**Формат данных:**
```typescript
interface ReportData {
  totalOrders: number        // всего заказов
  activeOrders: number       // активных
  reservedOrders: number     // забронированных
  closedOrders: number       // закрытых
  totalRevenue: number       // общая выручка (₽)
  averageOrderValue: number  // средний чек (₽)
}
```

### 5. Настроена навигация

**`src/navigation/routes.tsx`** - определяет все маршруты:
```typescript
routes = [
  { path: '/', Component: IndexPage },
  { path: '/orders', Component: OrdersPage },
  { path: '/orders/create', Component: OrderFormPage },
  { path: '/orders/:id', Component: OrderDetailPage },
  { path: '/orders/:id/edit', Component: OrderFormPage },
  { path: '/reports', Component: ReportsPage },
]
```

**`src/components/App.tsx`** - настроен роутинг:
- Использует `BrowserRouter` и `Routes`
- Компонент `BackButtonManipulator` управляет кнопкой "Назад" Telegram
- Автоматически показывает/скрывает кнопку "Назад" в зависимости от маршрута

### 6. Применена дизайн-система

**Цветовая палитра** (Teal + Orange, Flat Design):
```css
--color-primary: #0D9488      /* Бирюзовый - основной */
--color-secondary: #14B8A6    /* Светлый бирюзовый */
--color-accent: #EA580C       /* Оранжевый - для CTA */
--color-background: #F0FDFA   /* Светло-бирюзовый фон */
--color-destructive: #DC2626  /* Красный - закрытие */
```

**Типографика:**
- Шрифт: **Plus Jakarta Sans** (300, 400, 500, 600, 700)
- Импорт из Google Fonts в `src/index.css`

**Стиль:**
- Flat Design (без теней, градиентов, объёма)
- Быстрые переходы (150-200ms)
- Простые hover эффекты (opacity, scale)

**Применено в:**
- `src/index.css` - глобальные стили + CSS переменные
- `index.html` - meta theme-color, заголовок
- Все компоненты используют Telegram UI с кастомными стилями

### 7. Файлы конфигурации

**`.env`** - переменные окружения:
```env
VITE_API_URL=http://localhost:4000
```

**`.env.example`** - пример для разработчиков:
```env
VITE_API_URL=http://localhost:4000
```

**`vite.config.ts`** - конфигурация сборщика:
- `base: '/reactjs-template'` - базовый путь (нужно изменить при деплое)
- `basicSsl()` - закомментирован (раскомментировать для HTTPS в Telegram)

**`package.json`** - зависимости:
```json
{
  "dependencies": {
    "@telegram-apps/telegram-ui": "^2.1.4",
    "@twa-dev/sdk": "^7.0.0",
    "react": "^18.2.0",
    "react-router-dom": "^6.23.0"
  }
}
```

---

## 🏗️ Архитектура приложения

### Слои приложения

```
┌─────────────────────────────────────┐
│         UI Components               │
│  (Pages + Telegram UI)              │
└────────────┬────────────────────────┘
             │
┌────────────▼────────────────────────┐
│      Business Logic Layer           │
│  (React hooks, state management)    │
└────────────┬────────────────────────┘
             │
┌────────────▼────────────────────────┐
│       API Service Layer             │
│  (apiService - REST calls + JWT)    │
└────────────┬────────────────────────┘
             │
┌────────────▼────────────────────────┐
│      Backend REST API               │
│  (Node.js/Express + PostgreSQL)     │
└─────────────────────────────────────┘
```

### Поток данных

#### Авторизация при запуске:
```
1. App загружается в Telegram
2. Получаем WebApp.initDataUnsafe.user
3. apiService.authenticate() → POST /api/auth
4. Получаем JWT токен
5. storage.setToken(token)
6. Все запросы теперь с Bearer token
```

#### Загрузка списка заказов:
```
1. OrdersPage монтируется
2. useEffect вызывает loadOrders()
3. apiService.getOrders() → GET /api/orders (with JWT)
4. setState(orders)
5. Отрисовка списка с фильтрацией
```

#### Создание заказа:
```
1. Заполнение формы в OrderFormPage
2. handleSubmit() валидирует данные
3. apiService.createOrder(formData) → POST /api/orders
4. navigate('/orders') - переход к списку
5. OrdersPage перезагружает список
```

#### Закрытие заказа:
```
1. OrderDetailPage открыт для конкретного заказа
2. Кнопка "Закрыть заказ" → handleCloseOrder()
3. apiService.updateOrder(id, { status: 'closed', endDate: now })
4. setState(updatedOrder) - локальное обновление
5. Отображается выручка
```

### State Management

**Используется только React hooks (без Redux/MobX):**
- `useState` - локальное состояние компонента
- `useEffect` - загрузка данных при монтировании
- `useNavigate` - программная навигация
- `useParams` - получение параметров из URL

**Пример паттерна загрузки данных:**
```typescript
const [data, setData] = useState([])
const [loading, setLoading] = useState(true)
const [error, setError] = useState(null)

useEffect(() => {
  const load = async () => {
    setLoading(true)
    const response = await apiService.getData()
    if (response.error) {
      setError(response.error.message)
    } else {
      setData(response.data)
    }
    setLoading(false)
  }
  load()
}, [])
```

---

## 📁 Структура файлов

```
kislorod-tg-app/
├── .env                        # Переменные окружения (НЕ коммитить!)
├── .env.example                # Пример .env файла
├── package.json                # Зависимости
├── vite.config.ts              # Конфигурация Vite
├── tsconfig.json               # Конфигурация TypeScript
├── index.html                  # HTML точка входа
│
├── README.md                   # Краткое описание проекта
├── SETUP.md                    # Подробная инструкция по настройке
├── AI_HANDOFF.md               # 👈 ЭТОТ ФАЙЛ (для ИИ)
│
├── design-system/              # Сгенерированная дизайн-система
│   └── kislorod-rental/
│       └── MASTER.md           # Полное описание дизайна
│
├── public/                     # Статические файлы
│
└── src/
    ├── index.tsx               # Точка входа React
    ├── index.css               # Глобальные стили + CSS переменные
    │
    ├── components/             # Переиспользуемые компоненты
    │   ├── App.tsx            # Главный компонент с роутингом
    │   ├── Root.tsx           # Обёртка с ErrorBoundary
    │   ├── ErrorBoundary.tsx  # Обработка ошибок
    │   └── Link/              # Компонент ссылки
    │
    ├── pages/                  # Страницы приложения
    │   ├── IndexPage/         # Главная с навигацией
    │   │   └── IndexPage.tsx
    │   ├── OrdersPage/        # Список заказов
    │   │   └── OrdersPage.tsx
    │   ├── OrderDetailPage/   # Детали заказа
    │   │   └── OrderDetailPage.tsx
    │   ├── OrderFormPage/     # Форма создания/редактирования
    │   │   └── OrderFormPage.tsx
    │   └── ReportsPage/       # Отчёты и статистика
    │       └── ReportsPage.tsx
    │
    ├── navigation/             # Настройка роутинга
    │   └── routes.tsx         # Определение всех маршрутов
    │
    ├── services/               # Бизнес-логика
    │   └── api.service.ts     # API клиент с JWT авторизацией
    │
    ├── types/                  # TypeScript типы
    │   ├── order.ts           # Типы для заказов
    │   └── api.ts             # Типы для API
    │
    ├── config/                 # Конфигурация
    │   └── api.ts             # URL и endpoints API
    │
    └── utils/                  # Утилиты
        └── storage.ts         # Работа с localStorage
```

### Важные файлы по приоритету

**🔴 КРИТИЧЕСКИЕ (не трогать без необходимости):**
1. `src/services/api.service.ts` - вся логика API
2. `src/types/order.ts` - контракт данных с бэкендом
3. `src/components/App.tsx` - роутинг и Telegram BackButton

**🟡 ВАЖНЫЕ (основная функциональность):**
4. `src/pages/OrdersPage/OrdersPage.tsx` - список заказов
5. `src/pages/OrderFormPage/OrderFormPage.tsx` - форма создания/редактирования
6. `src/pages/OrderDetailPage/OrderDetailPage.tsx` - детали и закрытие
7. `src/pages/ReportsPage/ReportsPage.tsx` - отчёты

**🟢 ВТОРОСТЕПЕННЫЕ:**
8. `src/pages/IndexPage/IndexPage.tsx` - главная страница
9. `src/navigation/routes.tsx` - список роутов
10. `src/index.css` - глобальные стили

---

## 🔌 API интеграция

### Контракт с бэкендом

**Все эндпоинты требуют JWT токен в заголовке (кроме /auth):**
```
Authorization: Bearer <token>
```

### 1. Авторизация

```http
POST /api/auth
Content-Type: application/json

{
  "telegramId": 123456789,
  "firstName": "Иван",
  "lastName": "Иванов",
  "username": "ivan_ivanov"
}

Response 200:
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}

Response 400/401:
{
  "message": "Invalid user data",
  "statusCode": 400
}
```

### 2. Получить все заказы

```http
GET /api/orders
Authorization: Bearer <token>

Response 200:
{
  "orders": [
    {
      "id": "uuid",
      "productName": "Кислородный баллон",
      "startDate": "2026-08-21T00:00:00.000Z",
      "endDate": "2026-08-23T00:00:00.000Z",
      "pricePerDay": 1000,
      "phoneNumber": "+79991234567",
      "location": "Москва, ул. Ленина 1",
      "status": "active",
      "createdAt": "2026-08-20T10:00:00.000Z",
      "updatedAt": "2026-08-20T10:00:00.000Z"
    }
  ],
  "total": 15
}
```

### 3. Получить заказ по ID

```http
GET /api/orders/:id
Authorization: Bearer <token>

Response 200:
{
  "order": { /* объект Order */ }
}

Response 404:
{
  "message": "Order not found",
  "statusCode": 404
}
```

### 4. Создать заказ

```http
POST /api/orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "productName": "Название продукта",
  "startDate": "2026-08-21T00:00:00.000Z",
  "endDate": "2026-08-23T00:00:00.000Z",  // необязательно
  "pricePerDay": 1000,
  "phoneNumber": "+79991234567",
  "location": "Адрес"
}

Response 201:
{
  "order": { /* созданный Order */ }
}
```

### 5. Обновить заказ

```http
PATCH /api/orders/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "productName": "Новое название",  // необязательно
  "endDate": "2026-08-25T00:00:00.000Z",  // необязательно
  "status": "closed"  // необязательно
}

Response 200:
{
  "order": { /* обновлённый Order */ }
}
```

### 6. Удалить заказ

```http
DELETE /api/orders/:id
Authorization: Bearer <token>

Response 204: (No Content)

Response 404:
{
  "message": "Order not found",
  "statusCode": 404
}
```

### 7. Получить отчёт

```http
GET /api/orders/report
Authorization: Bearer <token>

Response 200:
{
  "totalOrders": 50,
  "activeOrders": 15,
  "reservedOrders": 10,
  "closedOrders": 25,
  "totalRevenue": 125000,
  "averageOrderValue": 5000
}
```

**⚠️ ВАЖНО для бэкенда:**
- `totalRevenue` - сумма выручки ТОЛЬКО по закрытым заказам
- Формула выручки: `(endDate - startDate) в днях * pricePerDay`
- `averageOrderValue` - средняя выручка по закрытым заказам

### Обработка ошибок

API Service всегда возвращает:
```typescript
{
  data?: T        // данные при успехе
  error?: {       // ошибка при провале
    message: string
    statusCode: number
  }
}
```

**Пример использования:**
```typescript
const response = await apiService.getOrders()

if (response.error) {
  // Показать ошибку пользователю
  setError(response.error.message)
} else {
  // Обработать данные
  setOrders(response.data.orders)
}
```

---

## 🎨 Дизайн-система

### Цветовая палитра

**Файл:** `design-system/kislorod-rental/MASTER.md`

```css
/* Primary - основной цвет (кнопки, акценты) */
--color-primary: #0D9488

/* Secondary - вторичный (hover states) */
--color-secondary: #14B8A6

/* Accent - выделяющийся (CTA кнопки, важные действия) */
--color-accent: #EA580C

/* Background - фон приложения */
--color-background: #F0FDFA

/* Card - фон карточек */
--color-card: #FFFFFF

/* Muted - приглушённый (второстепенная информация) */
--color-muted: #E8F1F4
--color-muted-foreground: #475569

/* Border - границы элементов */
--color-border: #99F6E4

/* Destructive - опасные действия (удалить, закрыть) */
--color-destructive: #DC2626
--color-on-destructive: #FFFFFF
```

### Типографика

**Шрифт:** Plus Jakarta Sans  
**Веса:** 300 (light), 400 (regular), 500 (medium), 600 (semibold), 700 (bold)

**Использование:**
- Заголовки (h1, h2): 600-700
- Основной текст: 400
- Кнопки и метки: 500-600
- Вторичный текст: 300-400

### UI Компоненты (Telegram UI)

**Используемые компоненты:**
- `List` - контейнер для списков
- `Section` - секция с заголовком и подвалом
- `Cell` - элемент списка (кликабельный)
- `Button` - кнопка (размеры: s, m, l; режимы: filled, outline, plain, destructive)
- `Input` - поле ввода
- `Segmented` - сегментированный контрол (для фильтров)
- `Badge` - бейдж (для статусов)
- `Placeholder` - заглушка при загрузке/ошибке
- `Spinner` - индикатор загрузки
- `Card` - карточка

**Паттерны использования:**

```tsx
// Список с секциями
<List>
  <Section header="Заголовок" footer="Подпись">
    <Cell>Элемент 1</Cell>
    <Cell>Элемент 2</Cell>
  </Section>
</List>

// Кнопка
<Button size="l" stretched onClick={handler}>
  Текст кнопки
</Button>

// Поле ввода
<Input
  header="Название поля"
  placeholder="Подсказка"
  value={value}
  onChange={(e) => setValue(e.target.value)}
/>
```

### Responsive Design

**Breakpoints не используются** - Telegram Mini App всегда в мобильном размере.

**Но учитывается:**
- Telegram Theme (light/dark) - автоматически через `WebApp.colorScheme`
- Telegram Platform (iOS/Android) - автоматически через `WebApp.platform`

---

## 💡 Важные детали реализации

### 1. Telegram BackButton

**Местоположение:** `src/components/App.tsx`

Компонент `BackButtonManipulator` управляет кнопкой "Назад" в Telegram:
- На главной странице (`/`) - скрыта
- На всех остальных страницах - показана
- При клике - переход на предыдущую страницу

```typescript
useEffect(() => {
  if (location.pathname === '/') {
    WebApp.BackButton.hide()
  } else {
    WebApp.BackButton.show()
  }
}, [location])
```

### 2. Форматирование дат

**Паттерн используется везде:**
```typescript
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

// Вывод: "21.08.2026"
```

**Для API отправляем ISO string:**
```typescript
const startDate = new Date(formData.startDate).toISOString()
// "2026-08-21T00:00:00.000Z"
```

### 3. Расчёт выручки

**Логика** (используется в OrdersPage и OrderDetailPage):
```typescript
const calculateRevenue = (order: Order) => {
  if (!order.endDate) return 0
  
  const days = Math.ceil(
    (new Date(order.endDate).getTime() - new Date(order.startDate).getTime()) 
    / (1000 * 60 * 60 * 24)
  )
  
  return days * order.pricePerDay
}
```

**⚠️ ВАЖНО:**
- Если `endDate` отсутствует - выручка = 0 (заказ активен)
- Используется `Math.ceil` - неполный день считается как полный
- Формула: `количество_дней * цена_за_день`

### 4. Статусы заказов

**Типы:**
```typescript
type OrderStatus = 'active' | 'reserved' | 'closed'
```

**Бейджи:**
```typescript
const statusConfig = {
  active: { label: 'Активный', type: 'number' },
  reserved: { label: 'Забронирован', type: 'dot' },
  closed: { label: 'Закрыт', type: 'dot' },
}
```

**Переходы статусов:**
- `active` → `closed` (при возврате товара)
- `reserved` → `active` (при выдаче товара)
- `reserved` → `closed` (при отмене брони)

### 5. Валидация формы

**В OrderFormPage:**
```typescript
// Проверка обязательных полей
if (!formData.productName || !formData.phoneNumber || !formData.location) {
  setError('Заполните все обязательные поля')
  return
}

// Проверка цены
if (formData.pricePerDay <= 0) {
  setError('Цена должна быть больше 0')
  return
}
```

**Можно добавить:**
- Валидацию формата телефона
- Валидацию дат (endDate >= startDate)
- Минимальную/максимальную цену

### 6. Обработка ошибок сети

**Паттерн в apiService:**
```typescript
try {
  const response = await fetch(url, options)
  if (!response.ok) {
    const error = await response.json()
    return { error }
  }
  const data = await response.json()
  return { data }
} catch (error) {
  return {
    error: {
      message: 'Ошибка сети',
      statusCode: 0
    }
  }
}
```

**Отображение ошибок:**
```tsx
{error && (
  <Cell subtitle="Ошибка">
    <div style={{ color: 'var(--tgui--destructive_text_color)' }}>
      {error}
    </div>
  </Cell>
)}
```

---

## 🚧 Что нужно доделать

### Критичные задачи (блокеры)

#### 1. ✅ Интеграция с бэкендом
**Статус:** Ждёт реализации на бэкенде  
**Что нужно:**
- Развернуть бэкенд на сервере
- Реализовать все эндпоинты из раздела "API интеграция"
- Настроить CORS для фронтенда
- Получить production URL API

**Действия на фронтенде:**
- Обновить `.env`: `VITE_API_URL=https://api.kislorod.com`
- Протестировать все запросы
- Проверить обработку ошибок

#### 2. ✅ Telegram Bot Integration
**Статус:** Нужно настроить бота  
**Что нужно:**
- Создать бота через @BotFather
- Получить Bot Token
- Настроить Mini App URL
- Протестировать запуск из Telegram

**Шаги:**
1. Отправить `/newbot` в @BotFather
2. Отправить `/newapp` для создания Mini App
3. Указать URL: `https://your-domain.com` (после деплоя)
4. Протестировать открытие через команду `/start`

### Важные задачи (желательно сделать)

#### 3. 🟡 Деплой на Vercel/Netlify
**Приоритет:** Высокий  
**Что нужно:**
- Выбрать платформу (Vercel рекомендуется)
- Подключить GitHub репозиторий
- Настроить environment variables
- Настроить кастомный домен (опционально)

**Конфигурация для Vercel:**
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "environmentVariables": {
    "VITE_API_URL": "https://api.kislorod.com"
  }
}
```

#### 4. 🟡 Добавить Loading States
**Приоритет:** Средний  
**Где:** Все страницы с API запросами

**Текущее состояние:**
- ✅ OrdersPage - есть Spinner
- ✅ OrderDetailPage - есть Spinner
- ✅ ReportsPage - есть Spinner
- ✅ OrderFormPage - есть loading на кнопке

**Можно улучшить:**
- Добавить skeleton screens вместо spinner
- Показывать прогресс при создании заказа
- Добавить оптимистичные обновления UI

#### 5. 🟡 Улучшить обработку ошибок
**Приоритет:** Средний

**Текущее состояние:**
- ✅ Базовая обработка есть
- ❌ Нет разных типов ошибок (сеть, валидация, авторизация)
- ❌ Нет retry механизма

**Что добавить:**
```typescript
// Разные типы ошибок
interface ApiError {
  message: string
  statusCode: number
  type: 'network' | 'validation' | 'auth' | 'server'
}

// Retry для сетевых ошибок
const retryRequest = async (fn, retries = 3) => {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn()
    } catch (error) {
      if (i === retries - 1) throw error
      await delay(1000 * Math.pow(2, i)) // exponential backoff
    }
  }
}
```

### Опциональные улучшения

#### 6. 🟢 Пагинация списка заказов
**Приоритет:** Низкий  
**Когда нужно:** При >50 заказах

```typescript
// API должен поддерживать:
GET /api/orders?page=1&limit=20

// Фронтенд:
const [page, setPage] = useState(1)
const [hasMore, setHasMore] = useState(true)

const loadMore = async () => {
  const response = await apiService.getOrders(page + 1)
  setOrders([...orders, ...response.data.orders])
  setHasMore(response.data.hasMore)
  setPage(page + 1)
}
```

#### 7. 🟢 Поиск по заказам
**Приоритет:** Низкий

```typescript
// Добавить в OrdersPage
const [searchQuery, setSearchQuery] = useState('')

const filteredOrders = orders.filter(order => 
  order.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
  order.phoneNumber.includes(searchQuery) ||
  order.location.toLowerCase().includes(searchQuery.toLowerCase())
)
```

#### 8. 🟢 Фильтры по датам
**Приоритет:** Низкий

```tsx
// Добавить date range picker
<Input
  type="date"
  value={dateFrom}
  onChange={e => setDateFrom(e.target.value)}
/>
<Input
  type="date"
  value={dateTo}
  onChange={e => setDateTo(e.target.value)}
/>

// Фильтрация
const filteredByDate = orders.filter(order => {
  const orderDate = new Date(order.createdAt)
  return orderDate >= new Date(dateFrom) && orderDate <= new Date(dateTo)
})
```

#### 9. 🟢 Загрузка фото продуктов
**Приоритет:** Низкий

**Что нужно:**
- Добавить поле `photos: string[]` в Order type
- Добавить file input в OrderFormPage
- Реализовать upload на бэкенд (S3/Cloudinary)
- Отображать галерею в OrderDetailPage

#### 10. 🟢 История изменений заказа
**Приоритет:** Низкий

**Схема:**
```typescript
interface OrderHistory {
  id: string
  orderId: string
  action: 'created' | 'updated' | 'closed'
  changes: Record<string, any>
  userId: string
  createdAt: string
}
```

---

## 🐛 Частые проблемы и решения

### Проблема 1: CORS ошибки при запросах к API

**Симптомы:**
```
Access to fetch at 'http://localhost:4000/api/orders' from origin 'http://localhost:5173' 
has been blocked by CORS policy
```

**Решение на бэкенде (Node.js/Express):**
```javascript
const cors = require('cors')

app.use(cors({
  origin: [
    'http://localhost:5173',
    'https://your-production-domain.com'
  ],
  credentials: true
}))
```

### Проблема 2: Telegram данные недоступны вне Telegram

**Симптомы:**
```typescript
WebApp.initDataUnsafe.user // undefined при разработке
```

**Решение (только для разработки!):**
```typescript
// В src/services/api.service.ts
const telegramUser = WebApp.initDataUnsafe?.user || {
  id: 123456789, // тестовый ID
  first_name: 'Test',
  last_name: 'User',
  username: 'testuser'
}

// ⚠️ УДАЛИТЬ ПЕРЕД ПРОДАКШЕНОМ!
```

### Проблема 3: BackButton не работает

**Симптомы:**
Кнопка "Назад" в Telegram не реагирует на клики.

**Причины:**
1. Не вызван `WebApp.ready()`
2. Обработчик не добавлен
3. Конфликт с BrowserRouter

**Решение:**
Проверить `src/components/App.tsx`:
```typescript
useEffect(() => {
  function onClick() {
    navigate(-1)
  }
  WebApp.BackButton.onClick(onClick)
  
  return () => WebApp.BackButton.offClick(onClick)
}, [navigate])
```

### Проблема 4: JWT токен не сохраняется

**Симптомы:**
При перезагрузке приложения пользователь не авторизован.

**Причины:**
1. localStorage недоступен
2. Токен не сохраняется после получения
3. Неправильный ключ в localStorage

**Решение:**
```typescript
// Проверить в DevTools → Application → Local Storage
// Ключ: kislorod_auth_token

// Проверить код:
const response = await apiService.authenticate()
if (response.data?.token) {
  storage.setToken(response.data.token) // ВАЖНО!
}
```

### Проблема 5: Даты отображаются неправильно

**Симптомы:**
- Даты сдвигаются на день
- Неправильный формат

**Причина:**
Timezone offset при парсинге строки даты.

**Решение:**
```typescript
// НЕПРАВИЛЬНО:
new Date('2026-08-21') // может дать 20.08.2026 из-за UTC

// ПРАВИЛЬНО:
// Для API - всегда ISO string
new Date(dateString).toISOString()

// Для отображения - явный формат
new Date(dateString).toLocaleDateString('ru-RU', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric'
})
```

### Проблема 6: TypeScript ошибки после изменения типов

**Симптомы:**
```
Property 'newField' does not exist on type 'Order'
```

**Решение:**
1. Обновить тип в `src/types/order.ts`
2. Обновить все использования
3. Перезапустить TypeScript сервер: `Ctrl+Shift+P → TypeScript: Restart TS Server`

### Проблема 7: Стили не применяются

**Симптомы:**
- Цвета не работают
- Шрифты не загружаются

**Решение:**
```css
/* Проверить src/index.css */

/* 1. Google Fonts импортирован? */
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans...');

/* 2. CSS переменные определены? */
:root {
  --color-primary: #0D9488;
  /* ... */
}

/* 3. Font-family применён? */
body {
  font-family: 'Plus Jakarta Sans', sans-serif;
}
```

### Проблема 8: Build падает с ошибками

**Симптомы:**
```bash
npm run build
# ERROR: ...
```

**Частые причины:**
1. ESLint ошибки
2. TypeScript ошибки
3. Неиспользуемые импорты

**Решение:**
```bash
# 1. Проверить линтер
npm run lint

# 2. Исправить автоматически
npm run lint:fix

# 3. Проверить TypeScript
npx tsc --noEmit

# 4. Очистить кэш
rm -rf node_modules dist
npm install
npm run build
```

---

## 🔧 Команды для работы

### Разработка

```bash
# Установка зависимостей
npm install

# Запуск dev сервера (HTTP)
npm run dev
# → http://localhost:5173

# Запуск с HTTPS (для Telegram)
# 1. Раскомментировать basicSsl() в vite.config.ts
# 2. npm run dev
# → https://192.168.x.x:5173

# Линтинг
npm run lint

# Автофикс линтера
npm run lint:fix

# Проверка типов
npx tsc --noEmit
```

### Сборка

```bash
# Production build
npm run build

# Превью production сборки
npm run preview

# Деплой на GitHub Pages
npm run deploy
```

### Отладка

```bash
# Просмотр структуры проекта
find src -type f -name "*.tsx" -o -name "*.ts"

# Поиск TODO комментариев
grep -r "TODO\|FIXME" src/

# Проверка размера бандла
npm run build
ls -lh dist/assets/
```

### Git команды

```bash
# Коммит изменений
git add .
git commit -m "feat: добавил пагинацию заказов"

# Пуш в репозиторий
git push origin main

# Создание новой ветки
git checkout -b feature/add-search

# Обновление с main
git pull origin main
```

---

## 📚 Полезные ссылки

### Документация технологий

- **React:** https://react.dev/
- **TypeScript:** https://www.typescriptlang.org/docs/
- **Vite:** https://vitejs.dev/
- **React Router:** https://reactrouter.com/
- **Telegram Mini Apps:** https://docs.telegram-mini-apps.com/
- **Telegram UI:** https://github.com/Telegram-Mini-Apps/TelegramUI

### Дизайн

- **Figma Community:** https://www.figma.com/community
- **Google Fonts:** https://fonts.google.com/
- **Coolors (палитры):** https://coolors.co/

### Деплой

- **Vercel:** https://vercel.com/docs
- **Netlify:** https://docs.netlify.com/
- **GitHub Pages:** https://pages.github.com/

---

## 🎯 Рекомендации для следующего ИИ

### При продолжении работы

1. **Сначала прочитай:**
   - Этот файл (AI_HANDOFF.md)
   - SETUP.md
   - design-system/kislorod-rental/MASTER.md

2. **Изучи ключевые файлы:**
   ```
   src/services/api.service.ts     # API логика
   src/types/order.ts               # Типы данных
   src/pages/OrdersPage/OrdersPage.tsx  # Главная функциональность
   ```

3. **Проверь состояние:**
   ```bash
   npm install
   npm run lint
   npm run build
   ```

4. **Перед изменениями:**
   - Запусти линтер: `npm run lint`
   - Проверь типы: `npx tsc --noEmit`
   - Убедись, что понимаешь flow данных

### Паттерны кода

**Создание новой страницы:**
1. Создать компонент в `src/pages/NewPage/NewPage.tsx`
2. Добавить route в `src/navigation/routes.tsx`
3. Использовать паттерн с loading/error/data states
4. Следовать существующей структуре (List → Section → Cell)

**Добавление нового API метода:**
1. Добавить тип в `src/types/`
2. Добавить метод в `src/services/api.service.ts`
3. Использовать в компоненте через async/await
4. Обработать ошибки через `response.error`

**Изменение дизайна:**
1. Проверить design-system/kislorod-rental/MASTER.md
2. Использовать CSS переменные из `src/index.css`
3. Следовать Flat Design принципам (без теней, градиентов)
4. Тестировать в светлой И тёмной теме Telegram

### Что НЕ делать

❌ Не удаляй TypeScript типы - они контракт с бэкендом  
❌ Не меняй структуру API без согласования с бэкендом  
❌ Не добавляй тяжёлые библиотеки без необходимости  
❌ Не комми `.env` файл  
❌ Не хардкодь URL API - используй переменные окружения  
❌ Не удаляй обработку ошибок  
❌ Не нарушай Flat Design стиль  

### Приоритеты при багфиксе

1. **Критичные баги** (приложение не работает):
   - Не загружаются данные
   - Падает при создании заказа
   - Не работает авторизация

2. **Важные баги** (функционал недоступен):
   - Не работает фильтрация
   - Не обновляется статус
   - Неправильный расчёт выручки

3. **Второстепенные** (визуальные):
   - Неправильные отступы
   - Цвета не соответствуют дизайну
   - Анимации дёргаются

### Тестирование изменений

**Перед коммитом:**
```bash
# 1. Линтер
npm run lint

# 2. TypeScript
npx tsc --noEmit

# 3. Build
npm run build

# 4. Ручное тестирование
npm run dev
# Проверить все основные сценарии
```

**Основные сценарии:**
- ✅ Создание заказа
- ✅ Просмотр списка
- ✅ Фильтрация по статусам
- ✅ Редактирование заказа
- ✅ Закрытие заказа
- ✅ Просмотр отчёта

---

## 📝 История изменений

**v1.0.0 - 21.08.2026**
- ✅ Удалён TON Connect
- ✅ Созданы все страницы (Orders, Form, Detail, Reports)
- ✅ Реализован API клиент с JWT
- ✅ Применена дизайн-система (Teal + Orange)
- ✅ Настроена навигация
- ✅ Документация готова

---

## 🤝 Контакты

**При возникновении вопросов:**
1. Проверь SETUP.md
2. Проверь этот файл
3. Изучи код в указанных файлах
4. Задай вопрос пользователю

**Структура вопроса:**
```
Что нужно сделать: [описание задачи]
Что уже пробовал: [твои действия]
Какая проблема: [конкретная ошибка или неясность]
Ожидаемый результат: [что должно получиться]
```

---

**Удачи в разработке! 🚀**

*Этот документ актуален на 21.08.2026. При значительных изменениях архитектуры - обнови его.*
