# SSE Demo — Server-Sent Events

Live data streaming demo: React + Redux Toolkit · Fastify.

## Как работает SSE

**Server-Sent Events** — встроенный в браузер механизм стриминга данных от сервера к клиенту поверх обычного HTTP.

### Протокол

Клиент открывает обычный GET-запрос. Сервер отвечает с `Content-Type: text/event-stream` и **не закрывает соединение** — вместо этого дописывает в тело ответа текстовые фреймы по мере появления данных:

```
event: ticker
data: {"symbol":"BTC","price":62140.50}

event: notification
data: {"level":"info","message":"Block mined"}

```

Каждый фрейм — это одно или несколько полей (`event:`, `data:`, `id:`, `retry:`), разделённых пустой строкой. Браузер парсит поток и вызывает `addEventListener` для каждого именованного события.

### Клиент: `EventSource`

```js
const es = new EventSource('/api/events');

es.addEventListener('ticker', (e) => {
  const data = JSON.parse(e.data);
  // { symbol, price, change, ... }
});

es.addEventListener('notification', (e) => {
  const data = JSON.parse(e.data);
  // { id, level, message, timestamp }
});
```

Что даёт `EventSource` по сравнению с `fetch` + `ReadableStream`:
- автоматический парсинг `text/event-stream` формата
- именованные события через `addEventListener`
- встроенный реконнект при обрыве (плюс кастомный backoff в этом проекте)
- заголовок `Last-Event-ID` для восстановления пропущенных событий

### Сервер: Fastify

```js
raw.writeHead(200, {
  'Content-Type': 'text/event-stream',
  'Cache-Control': 'no-cache, no-transform',
  'Connection': 'keep-alive',
});

// Пишем фреймы в открытый response stream
setInterval(() => {
  raw.write(`event: ticker\ndata: ${JSON.stringify(ticker)}\n\n`);
}, 800);
```

Ключевой момент — `connectionTimeout: 0` в Fastify, иначе сервер закроет долгоживущее соединение по таймауту.

### SSE vs WebSocket

| | SSE | WebSocket |
|---|---|---|
| Направление | Сервер → клиент | Двустороннее |
| Протокол | HTTP | Отдельный протокол (ws://) |
| Реконнект | Встроенный | Нужно реализовывать |
| Формат данных | Текст (event-stream) | Текст / бинарный |
| Прокси/CDN | Работает через стандартный HTTP | Требует поддержки upgrade |
| Когда использовать | Live feeds, нотификации, дашборды | Чаты, игры, совместное редактирование |

SSE проще в реализации и лучше подходит для сценариев, где данные идут только от сервера: котировки, алерты, логи, статусы задач.

---

## Структура проекта

```
sse-demo/
├── src/             # React + Vite + Tailwind + RTK
├── server/          # Fastify (SSE backend)
├── package.json
└── index.html
```

## Быстрый старт

```bash
npm install
npm run dev
```

Открыть: http://localhost:5173

Vite (:5173) проксирует `/api` → Fastify (:3001).

## Команды

```bash
npm run dev              # Запустить всё (фронт + бэк)
npm run dev:client       # Только фронтенд
npm run dev:server       # Только Fastify
npm run build            # Production-сборка (client/dist)
npm run lint             # ESLint
npm run type-check       # tsc --noEmit для client и server
npm run format           # Prettier
```

## SSE-события

| Событие | Частота | Payload |
|---------|---------|---------|
| `connected` | 1× при подключении | `{ timestamp, message }` |
| `ticker` | ~1.25/сек | `{ symbol, price, change, changePercent, volume }` |
| `notification` | ~0.25/сек | `{ id, level, message, timestamp }` |
| `heartbeat` | 1/15сек | `{ timestamp, uptime }` |

## Технические детали

- **EventSource** с экспоненциальным backoff (1.5 с → 3 → 6 → 12 → 24 с, cap **60 с**, до 5 попыток)
- **Redux slice** хранит последние 50 нотификаций, все тикеры по символам
- **Fastify** с `connectionTimeout: 0` для долгоживущих SSE-соединений
