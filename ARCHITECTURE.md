# Architecture — SSE Demo

**Назначение**: технический spec демонстрационного проекта Server-Sent Events.  
**Стек**: React 19 · TypeScript strict · Redux Toolkit · Tailwind CSS · Fastify 5.

---

## 1. Контекст и проблема

SSE — нативный браузерный механизм стриминга данных от сервера к клиенту по HTTP. В отличие от WebSocket, он однонаправленный, автоматически переподключается, работает через стандартный `EventSource` API. Этот проект наглядно демонстрирует:

- как настроить SSE-endpoint на Fastify
- как обрабатывать типизированные события в Redux
- реконнект с экспоненциальным backoff
- реальный UI с live-данными

---

## 2. Структура проекта

```
sse-demo/
├── src/                                # Frontend (React)
│   ├── app/
│   │   ├── store.ts                    # Redux store + типизированные хуки
│   │   └── App.tsx                     # Layout: MarketTicker | ConnectionStatus + NotificationFeed
│   ├── features/
│   │   └── live-stream/
│   │       ├── model/
│   │       │   ├── types.ts            # SseStatus, TickerData, NotificationItem, raw payload types
│   │       │   ├── liveStreamSlice.ts  # Redux slice
│   │       │   └── selectors.ts        # Типизированные селекторы
│   │       ├── hooks/
│   │       │   └── useSseStream.ts     # EventSource + reconnect logic
│   │       ├── ui/
│   │       │   ├── ConnectionStatus.tsx  # Статус + кнопки connect/disconnect
│   │       │   ├── MarketTicker.tsx      # Сетка тикеров
│   │       │   ├── TickerCard.tsx        # Одна карточка с flash-анимацией
│   │       │   ├── NotificationFeed.tsx  # Скролл-лог уведомлений
│   │       │   └── EventStats.tsx        # Счётчики событий
│   │       └── index.ts                # Public API фичи
│   ├── index.css                       # Tailwind + custom scrollbar
│   ├── main.tsx                        # Entry: StrictMode + Provider
│   └── vite-env.d.ts
│
├── server/                             # Backend Fastify (dev-only)
│   └── src/
│       ├── index.ts                    # Fastify app: CORS, routes, connectionTimeout: 0
│       ├── routes/
│       │   └── events.ts              # GET /api/events (SSE) + GET /api/health
│       └── lib/
│           └── eventGenerator.ts      # Генераторы событий + типы (shared source of truth)
│
├── package.json                       # Единый package.json (без workspaces)
├── vite.config.ts                     # proxy /api → localhost:3001
├── tsconfig.json                      # Client
├── tsconfig.server.json               # Server
├── tailwind.config.ts
├── postcss.config.js
├── eslint.config.js
├── prettier.config.js
└── index.html
```

---

## 3. SSE-события (протокол)

Все события именованные (`event: <type>`), данные в `data:` как JSON-строка.

| Событие        | Частота   | Payload                                                             |
|----------------|-----------|---------------------------------------------------------------------|
| `connected`    | 1×        | `{ timestamp, message }`                                            |
| `ticker`       | ~1.25/сек | `{ symbol, price, change, changePercent, volume }`                  |
| `notification` | ~0.25/сек | `{ id, level: info\|success\|warning\|error, message, timestamp }` |
| `heartbeat`    | 1/15сек   | `{ timestamp, uptime }`                                             |

Символы тикеров: `BTC ETH SOL BNB ADA DOT`.

---

## 4. Архитектурные решения

### 4.1 SSE Backend

Fastify (port 3001) — полноценный Node.js, удобная отладка через `tsx watch`. Vite проксирует `/api` → `localhost:3001` в dev.

### 4.2 Единый источник генерации событий

`server/src/lib/eventGenerator.ts` — единственное место, где определены типы событий и функции-генераторы. Fastify-роут импортирует из него.

### 4.3 Redux slice `liveStream`

```
status: idle | connecting | connected | disconnected | error
tickers: Record<symbol, TickerData>     — все 6 символов
notifications: NotificationItem[]       — последние 50, prepend
eventCount: number
tickerCount: number
notificationCount: number
lastHeartbeat: string | null
serverUptime: number
error: string | null
```

### 4.4 `useSseStream` — реконнект

- `MAX_RECONNECT_ATTEMPTS = 5`
- Задержка: `1500ms × 2^(attempt-1)` (exponential backoff)
- При превышении лимита → `setError()`
- Авто-коннект при монтировании, дисконнект при анмаунте
- Возвращает `{ status, connect, disconnect }` — ручное управление доступно из UI
- Хук вызывается только в `ConnectionStatus` — один `EventSource` на приложение

### 4.5 Почему EventSource, а не fetch + ReadableStream

На клиенте используется нативный `EventSource` API:
- Автоматический парсинг `text/event-stream` формата
- Поддержка именованных событий через `addEventListener`
- Встроенный реконнект (дополненный кастомным exponential backoff)
- `Last-Event-ID` для recovery

`fetch` + `ReadableStream` на клиенте — это антипаттерн для SSE: пришлось бы вручную парсить поток, реализовывать реконнект и именованные события.

---

## 5. UI/UX

**Тема**: тёмный терминал/трейдинг дашборд.  
**Цвета** (Tailwind tokens):
- `surface` `#0f1117` — фон страницы
- `surface-card` `#181c27` — карточки
- `surface-muted` `#1e2436` — вложенные блоки
- `accent` `#4f8ef7` — акцент / connecting
- `up` `#22c55e` — рост / success
- `down` `#ef4444` — падение / error
- `warn` `#f59e0b` — предупреждение

**Layout**:
```
[Header: logo + title]
[MarketTicker 2-3col grid] | [ConnectionStatus]
                           | [NotificationFeed scroll]
[EventStats 3-col]
```

**Анимации**:
- `priceUp` / `priceDown` — flash-подсветка карточки при изменении цены
- `slideDown` — появление нового уведомления
- `pulse` — индикатор статуса

---

## 6. Команды

```bash
npm install              # установить всё
npm run dev              # Fastify :3001 + Vite :5173 параллельно
npm run dev:client       # только фронт
npm run dev:server       # только Fastify
npm run build            # vite build → dist/
npm run preview          # preview production build
npm run lint             # ESLint client
npm run type-check       # tsc --noEmit (client + server)
npm run format           # prettier --write
```

---

## 7. Возможные расширения (не реализованы)

| Идея | Детали |
|------|--------|
| Shared event generator package | Вынести `eventGenerator` в `packages/events` — если проект вырастет до workspaces |
| Фильтрация символов | Checkbox-список в UI, `?symbols=BTC,ETH` query param на endpoint |
| Исторические данные | RTK Query endpoint `GET /api/history` → загрузить последние N тикеров при коннекте |
| E2E тесты | Playwright: проверить коннект, получение события, реконнект |
| SSE с auth | Header `Authorization` не поддерживается `EventSource`; вариант — `?token=` query param или cookie |
| Server fanout | Redis Pub/Sub + несколько инстанций сервера |

---

## 8. Известные ограничения

- **`EventSource` не поддерживает кастомные заголовки** — auth через cookie или query param.
- **Один инстанс**: каждый инстанс Fastify генерирует независимые данные. Для синхронизации между инстансами нужен shared state (Redis).
