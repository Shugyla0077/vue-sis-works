# Telegram Clone on Vue 3 (KBTU Bonus Task)

Упрощённая версия **Telegram Web** на **Vue 3**, **Pinia**, **Vue Router**, **Composables**, **Ant Design Vue** и **MockAPI.io**.

## Архитектура проекта

```text
BonusTask/
├── .env                    # URL вашего проекта MockAPI.io
├── src/
│   ├── actions/            # HTTP-клиент и сервисы MockAPI (api.js, auth.js, chats.js, messages.js)
│   ├── assets/             # Глобальные стили
│   ├── components/         # Продвинутые переиспользуемые компоненты на Ant Design Vue
│   ├── composables/        # useChatFilters, usePolling, useAutoScroll, useTimeFormat
│   ├── router/             # Маршруты (/login, /, /chat/:id) + navigation guards
│   ├── store/              # Pinia stores (auth.js, chats.js, messages.js)
│   ├── views/              # LoginView.vue, MainPage.vue
│   ├── App.vue
│   └── main.js
```

## Настройка MockAPI.io (бесплатный план: 1 проект, 2 ресурса)

1. Перейдите на [https://mockapi.io/projects](https://mockapi.io/projects) и создайте **1 новый проект** (например, `telegram-clone`, prefix: `/api/v1`).
2. Создайте **Ресурс 1**: `users` со следующими полями:
   - `id` — Object ID (по умолчанию)
   - `name` — String
   - `username` — String
   - `email` — String
   - `password` — String
   - `avatar` — String
   - `token` — String
3. Создайте **Ресурс 2**: `chats` со следующими полями:
   - `id` — Object ID (по умолчанию)
   - `title` — String
   - `username` — String
   - `avatar` — String
   - `type` — String
   - `isOnline` — Boolean
   - `isPinned` — Boolean
   - `isMuted` — Boolean
   - `unreadCount` — Number
   - `lastMessage` — String
   - `lastMessageAt` — String
   - `messages` — Array
4. Скопируйте базовый URL проекта (вида `https://xxxxxxxx.mockapi.io/api/v1`) и вставьте его в файл `.env`:
   ```env
   VITE_MOCKAPI_URL=https://xxxxxxxx.mockapi.io/api/v1
   ```
5. Оставьте оба ресурса пустыми (`0` записей) — при первом входе приложение автоматически создаст стартовые чаты и демо-пользователя `student` / `123456` (или можно сразу зарегистрировать свой аккаунт на вкладке «Регистрация»).

## Запуск локально

```bash
cd BonusTask
npm install
npm run dev
```

## Реализованный функционал
- Авторизация (вход + регистрация) с сохранением `token` в `localStorage` и защитой маршрутов через `Vue Router`.
- Список чатов с закреплением, отключением звука, счётчиком непрочитанных и удалением.
- Поиск по чатам и текстам сообщений (с debounce) + фильтры (`Все`, `Непрочитанные`, `Закреп.`, `Личные`, `Группы`).
- Окно чата: отправка сообщений, ответы (reply), эмодзи, поиск внутри чата, удаление сообщений, очистка истории.
- Приём входящих сообщений: фоновый polling (`usePolling`), автоматический ответ собеседника с индикатором «печатает...» и кнопка «Принять входящее».
