# 🚀 Kislorod Rental App

Telegram Mini App для управления арендой товаров.

## ✨ Возможности

- 📦 **Управление заказами**: создание, редактирование, закрытие
- 🔍 **Фильтрация**: по статусам (активные, броня, закрытые)
- 📊 **Отчёты**: общая выручка, статистика по заказам
- 🎨 **Современный дизайн**: Flat Design с Teal + Orange палитрой
- 🔐 **JWT авторизация**: через Telegram User ID
- 📱 **Адаптивный интерфейс**: работает на всех устройствах

## 🏃 Быстрый старт

\`\`\`bash
# 1. Установка зависимостей
npm install

# 2. Настройка .env
echo "VITE_API_URL=http://localhost:4000" > .env

# 3. Запуск
npm run dev
\`\`\`

Подробная инструкция: **[SETUP.md](SETUP.md)**

## 📁 Структура проекта

\`\`\`
src/
├── pages/
│   ├── IndexPage/          # Главная с навигацией
│   ├── OrdersPage/         # Список заказов
│   ├── OrderDetailPage/    # Детали заказа
│   ├── OrderFormPage/      # Форма создания/редактирования
│   └── ReportsPage/        # Отчёты и статистика
├── services/
│   └── api.service.ts      # API клиент с JWT
├── types/
│   ├── order.ts            # Типы заказов
│   └── api.ts              # Типы API
├── config/
│   └── api.ts              # Конфигурация API
└── utils/
    └── storage.ts          # Работа с токеном
\`\`\`

## 🎨 Дизайн-система

- **Цвета**: Teal (#0D9488) + Orange (#EA580C)
- **Шрифт**: Plus Jakarta Sans
- **Стиль**: Flat Design
- **Компоненты**: Telegram UI (@telegram-apps/telegram-ui)

## 🔧 Технологии

- React 18 + TypeScript
- Vite
- React Router v6
- Telegram Mini Apps SDK
- Telegram UI Components

## 📝 API Endpoints

| Метод | Путь | Описание |
|-------|------|----------|
| POST | /api/auth | Авторизация |
| GET | /api/orders | Список заказов |
| GET | /api/orders/:id | Получить заказ |
| POST | /api/orders | Создать заказ |
| PATCH | /api/orders/:id | Обновить заказ |
| DELETE | /api/orders/:id | Удалить заказ |
| GET | /api/orders/report | Отчёт |

## 🤝 Как внести изменения

1. Форкни репозиторий
2. Создай ветку: \`git checkout -b feature/my-feature\`
3. Закоммить изменения: \`git commit -am 'Add feature'\`
4. Запуш: \`git push origin feature/my-feature\`
5. Создай Pull Request

## 📄 Лицензия

MIT

## 🆘 Поддержка

Если возникли вопросы, смотри [SETUP.md](SETUP.md) или создай Issue.

---

Сделано с ❤️ для Kislorod
