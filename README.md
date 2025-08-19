# SquadMate (Faceit тиммейт-файндер) — Starter

Готовый стартовый проект (**MVP-скелет**) для мобильного приложения и бэкенда:
- **mobile/** — React Native (Expo, TypeScript)
- **backend/** — Node.js + TypeScript + Express (REST)
- **db/** — PostgreSQL DDL (снапшоты состава, инвайты, чаты, level band)
- **design/** — дизайн-токены и UI-гайд
- **openapi.yaml** — контракты API

> Это рабочий шаблон для быстрого запуска. В коде помечены места `TODO:` для интеграции с Faceit API, реализацией скоринга и пуш-уведомлений.

## Быстрый старт

### Backend
```bash
cd backend
npm i
npm run dev
```
Сервер: `http://localhost:4000` (переменная `PORT` в `.env`)

### Mobile
```bash
cd mobile
npm i
npm run start
```
Обновите `API_URL` в `mobile/src/config.ts` при необходимости.

### База данных
```bash
psql < db/schema.sql
```

## Ключевые фичи в этом шаблоне
- Faceit OAuth (заглушка маршрута и интерфейсы) + точки расширения.
- Онбординг: роли T и позиции CT по картам.
- Поиск (свайпы), профиль кандидата, инвайты в команду.
- Команда (слоты по ролям), чаты (team + 1–1).
- Правило **level band** (разница максимум 1 уровень).
- OpenAPI-спека для фронта и автогенерации клиентов.

## Лицензия
MIT — можно использовать и модифицировать.


## Настройка Faceit Server API
1. Получи **Server API Key** в кабинете Faceit и пропиши в `backend/.env`:
   ```env
   FACEIT_API_BASE=https://open.faceit.com/data/v4
   FACEIT_API_KEY=YOUR_KEY
   FACEIT_GAME_ID=cs2
   ```
2. Эндпоинты-прокси (уже готовы):
   - `GET /api/faceit/player?nickname=ILYA`
   - `GET /api/faceit/player/{player_id}`
   - `GET /api/faceit/player/{player_id}/stats`
   - `GET /api/faceit/player/{player_id}/history`
3. В реальном приложении авторизацию пользователя делай через Faceit OAuth (клиент/редирект), а **серверный ключ** используй только на бэкенде.

## 🚀 Деплой (бесплатно)
### Render + Neon (рекомендовано)
1) Создай Neon Postgres и примени `db/schema.sql`.
2) Подключи репозиторий к Render (Web Service, rootDir=`backend`).
3) ENV: `DATABASE_URL`, `PORT=4000`, `FACEIT_API_BASE`, `FACEIT_API_KEY`, `FACEIT_GAME_ID=cs2`.
4) `render.yaml` уже в корне — можно импортировать как Blueprint.

### Railway (альтернатива)
Смотри `deploy/RAILWAY.md`.

### Fly.io (Docker)
- Используй `backend/Dockerfile` и `fly.toml`.
- Запусти workflow `.github/workflows/deploy-fly.yml` после добавления секретов:
  - `FLY_API_TOKEN`, `DATABASE_URL`, `FACEIT_API_KEY`.

## 🤖 Интеграция с Telegram WebApp

### 1) Настройка бота (BotFather)
- Создай бота: `/newbot` → получи `TELEGRAM_BOT_TOKEN`.
- (Опционально) Задай меню-кнопку Web App или используй клавиатуру из бота.

### 2) Хостинг WebApp
- Собери и выложи папку `webapp/` (Vite):
  ```bash
  cd webapp
  npm i
  npm run build
  ```
- Отдавай статику с любого хостинга (например, Render Static Site / Netlify / Vercel).
- Итоговый URL укажи как `TELEGRAM_WEBAPP_URL`.

### 3) Backend переменные окружения
```
TELEGRAM_BOT_TOKEN=xxxx:yyyy
TELEGRAM_WEBAPP_URL=https://your-domain/webapp/
```
Бэкенд проверяет подпись `initData` по правилам Telegram (см. `backend/src/telegram/verify.ts`) и создаёт сессию на `/api/tg/session`.

### 4) Запуск бота
```bash
cd backend
npm i
npm run bot
```
Команды:
- `/start` — отправляет клавиатуру с кнопкой **Открыть SquadMate** (web_app).
- `/app` — инлайн-кнопка-линк на WebApp.

### 5) На стороне WebApp
Клиент получает `initData` через SDK (`window.Telegram.WebApp.initData`) и отправляет на бэкенд:
`POST /api/tg/session { initData }` → сервер валидирует и возвращает пользователя.

> Дальше используй Telegram ID для привязки аккаунта к Faceit-профилю, загрузки предпочтений и т.п.


### Миграция для Telegram ID
Если база уже создана, примените изменения:
```sql
alter table users add column if not exists telegram_id text unique;
create index if not exists idx_team_members_levels on team_members(faceit_level);
```
