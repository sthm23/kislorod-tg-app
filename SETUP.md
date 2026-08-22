# Kislorod Rental - Инструкция по настройке

## 📋 Что было реализовано

### ✅ Удалено
- TON Connect зависимости и код
- Демо-страницы (Init Data, Launch Params, Theme Params)

### ✅ Создано

#### 1. **TypeScript типы**
- [src/types/order.ts](src/types/order.ts) - типы для заказов
- [src/types/api.ts](src/types/api.ts) - типы для API

#### 2. **API клиент**
- [src/services/api.service.ts](src/services/api.service.ts) - сервис для работы с API
- [src/config/api.ts](src/config/api.ts) - конфигурация API
- [src/utils/storage.ts](src/utils/storage.ts) - работа с localStorage для JWT токена

#### 3. **Страницы**
- [src/pages/OrdersPage](src/pages/OrdersPage) - список заказов с фильтрацией
- [src/pages/OrderDetailPage](src/pages/OrderDetailPage) - детали заказа
- [src/pages/OrderFormPage](src/pages/OrderFormPage) - форма создания/редактирования
- [src/pages/ReportsPage](src/pages/ReportsPage) - отчёты и статистика

#### 4. **Дизайн-система**
- Применены цвета Teal (#0D9488) + Orange (#EA580C)
- Шрифт Plus Jakarta Sans
- Flat Design стиль

## 🚀 Быстрый старт

### 1. Установка зависимостей

```bash
npm install
```

### 2. Настройка переменных окружения

Создай файл `.env` (уже создан):

```env
VITE_API_URL=http://localhost:4000
```

Когда задеплоишь бэкенд, измени URL на продакшн.

### 3. Удаление старой зависимости

```bash
npm uninstall @tonconnect/ui-react
```

### 4. Запуск в режиме разработки

```bash
npm run dev
```

Откроется на `http://localhost:5173`

### 5. Запуск в Telegram (с HTTPS)

Раскомментируй в [vite.config.ts](vite.config.ts:18):

```ts
// basicSsl(),  // <- убери //
```

Затем:

```bash
npm run dev
```

Получишь HTTPS ссылку типа `https://192.168.x.x:5173/`

Передай эту ссылку в @BotFather как Mini App URL.

## 📱 Структура приложения

### Маршруты (Routes)

| Путь | Компонент | Описание |
|------|-----------|----------|
| `/` | IndexPage | Главная страница с навигацией |
| `/orders` | OrdersPage | Список всех заказов с фильтрами |
| `/orders/create` | OrderFormPage | Создание нового заказа |
| `/orders/:id` | OrderDetailPage | Детали заказа |
| `/orders/:id/edit` | OrderFormPage | Редактирование заказа |
| `/reports` | ReportsPage | Отчёты и статистика |

### API методы

API клиент [src/services/api.service.ts](src/services/api.service.ts) предоставляет:

- `authenticate()` - авторизация через Telegram User ID
- `getOrders()` - получить все заказы
- `getOrderById(id)` - получить заказ по ID
- `createOrder(data)` - создать заказ
- `updateOrder(id, data)` - обновить заказ
- `deleteOrder(id)` - удалить заказ
- `getReport()` - получить отчёт

### Авторизация

При первом запуске приложение:
1. Получает данные пользователя из Telegram (`WebApp.initDataUnsafe.user`)
2. Отправляет `telegramId`, `firstName`, `lastName`, `username` на бэкенд
3. Получает JWT токен
4. Сохраняет токен в localStorage
5. Все последующие запросы идут с заголовком `Authorization: Bearer <token>`

## 🎨 Дизайн-система

Применённые цвета (из [design-system/kislorod-rental/MASTER.md](design-system/kislorod-rental/MASTER.md)):

```css
--color-primary: #0D9488       /* Teal для основных элементов */
--color-accent: #EA580C        /* Orange для CTA кнопок */
--color-background: #F0FDFA    /* Светлый фон */
--color-destructive: #DC2626   /* Красный для закрытия заказов */
```

Шрифт: **Plus Jakarta Sans** (300, 400, 500, 600, 700)

## 📝 Как работать с формой

### Создание заказа

1. Переходим `/orders/create`
2. Заполняем:
   - Название продукта *
   - Номер телефона *
   - Локация *
   - Дата начала *
   - Дата конца (необязательно)
   - Цена за день *
3. Нажимаем "Создать заказ"

### Закрытие заказа

1. Открываем заказ `/orders/:id`
2. Нажимаем "Закрыть заказ"
3. Автоматически:
   - Устанавливается `endDate = сегодня`
   - Статус меняется на `closed`
   - Считается выручка

## 🔧 Что нужно сделать на бэкенде

### 1. Эндпоинт аутентификации

```
POST /api/auth
Body: {
  telegramId: number
  firstName: string
  lastName?: string
  username?: string
}
Response: {
  token: string
}
```

### 2. Эндпоинт отчётов

```
GET /api/orders/report
Headers: Authorization: Bearer <token>
Response: {
  totalOrders: number
  activeOrders: number
  reservedOrders: number
  closedOrders: number
  totalRevenue: number
  averageOrderValue: number
}
```

### 3. Middleware для JWT

Все запросы к `/api/orders/*` должны проверять JWT токен из заголовка `Authorization`.

## 🐛 Возможные проблемы

### CORS ошибки

Если при запросах к API видишь CORS ошибки, на бэкенде добавь:

```js
app.use(cors({
  origin: ['http://localhost:5173', 'https://твой-домен.com'],
  credentials: true
}));
```

### Telegram данные недоступны

В режиме разработки вне Telegram `WebApp.initDataUnsafe.user` может быть пустым.

Для тестирования можно временно захардкодить данные в [src/services/api.service.ts](src/services/api.service.ts:54):

```ts
const telegramUser = WebApp.initDataUnsafe?.user || {
  id: 123456789,
  first_name: 'Test',
  last_name: 'User',
  username: 'testuser',
};
```

## 📦 Деплой

### GitHub Pages

1. Обнови `homepage` в [package.json](package.json:6):

```json
"homepage": "https://твой-username.github.io/твой-репо"
```

2. Обнови `base` в [vite.config.ts](vite.config.ts:8):

```ts
base: '/твой-репо/',
```

3. Задеплой:

```bash
npm run deploy
```

### Vercel / Netlify

Просто коннекти GitHub репозиторий, они автоматически соберут проект.

Не забудь добавить переменную окружения `VITE_API_URL` в настройках проекта!

## ✅ Чек-лист перед продакшном

- [ ] Обновить `VITE_API_URL` на продакшн URL
- [ ] Убрать тестовые данные пользователя (если добавлял)
- [ ] Проверить, что бэкенд возвращает правильные CORS заголовки
- [ ] Протестировать все сценарии в реальном Telegram
- [ ] Обновить `base` и `homepage` для деплоя

## 🎯 Что дальше?

Можно добавить:
- Пагинацию для списка заказов
- Поиск по заказам
- Фильтры по датам
- Экспорт отчётов в PDF/CSV
- Push-уведомления через Telegram Bot API
- Загрузку фото продуктов
- История изменений заказа

Удачи с проектом! 🚀
