export type EventType = 'ticker' | 'notification' | 'heartbeat' | 'connected';

export interface TickerData {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
}

export interface NotificationData {
  id: string;
  level: 'info' | 'warning' | 'error' | 'success';
  message: string;
  timestamp: string;
}

export interface HeartbeatData {
  timestamp: string;
  uptime: number;
}

export interface SseEvent<T = unknown> {
  type: EventType;
  data: T;
}

// ---------------------------------------------------------------------------
// Tickers
// ---------------------------------------------------------------------------

const SYMBOLS = ['BTC', 'ETH', 'SOL', 'BNB', 'ADA', 'DOT'] as const;

const basePrice: Record<string, number> = {
  BTC: 62_000,
  ETH: 3_400,
  SOL: 145,
  BNB: 580,
  ADA: 0.52,
  DOT: 8.4,
};

const currentPrice: Record<string, number> = { ...basePrice };

export function generateTickerEvent(): SseEvent<TickerData> {
  const symbol = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
  const prev = currentPrice[symbol];
  const delta = prev * (Math.random() * 0.008 - 0.004);
  const next = Math.max(prev + delta, prev * 0.9);
  currentPrice[symbol] = next;

  const change = next - basePrice[symbol];
  const changePercent = (change / basePrice[symbol]) * 100;

  return {
    type: 'ticker',
    data: {
      symbol,
      price: parseFloat(next.toFixed(next > 10 ? 2 : 4)),
      change: parseFloat(change.toFixed(next > 10 ? 2 : 4)),
      changePercent: parseFloat(changePercent.toFixed(2)),
      volume: Math.floor(Math.random() * 50_000 + 1_000),
    },
  };
}

// ---------------------------------------------------------------------------
// Notifications — templates with dynamic values
// ---------------------------------------------------------------------------

function rand(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function randInt(min: number, max: number): number {
  return Math.floor(rand(min, max));
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

type NLevel = NotificationData['level'];

const EXCHANGES = ['Binance', 'Coinbase', 'Kraken', 'OKX'] as const;

const templates: Array<() => { level: NLevel; message: string }> = [
  // info
  () => ({
    level: 'info',
    message: `Block #${randInt(1_847_000, 1_850_000).toLocaleString()} mined — ${randInt(800, 2_500)} txns`,
  }),
  () => ({
    level: 'info',
    message: `Peer mesh: ${randInt(700, 1_100)} nodes, ${randInt(8, 45)}ms avg latency`,
  }),
  () => ({
    level: 'info',
    message: `Mempool: ${randInt(10_000, 50_000).toLocaleString()} pending txns`,
  }),
  () => ({
    level: 'info',
    message: `API usage: ${randInt(100, 700)}/${1_000} requests, avg response ${randInt(5, 30)}ms`,
  }),
  () => ({
    level: 'info',
    message: `System: CPU ${rand(15, 55).toFixed(1)}%, RAM ${rand(1.1, 2.4).toFixed(2)} GB`,
  }),

  // success
  () => {
    const sym = pick(SYMBOLS);
    const side = pick(['BUY', 'SELL'] as const);
    const price = currentPrice[sym] ?? basePrice[sym];
    const qty = parseFloat(rand(0.01, 5).toFixed(4));
    return {
      level: 'success' as const,
      message: `Order filled: ${side} ${qty} ${sym} @ $${price.toFixed(2)}`,
    };
  },
  () => ({
    level: 'success',
    message: `${pick(EXCHANGES)} WS reconnected — ${randInt(5, 25)} subscriptions, ${randInt(50, 300)}ms downtime`,
  }),
  () => ({
    level: 'success',
    message: `Sync complete: ${randInt(3, 12)} streams, ${randInt(10, 80)} events/sec throughput`,
  }),

  // warning
  () => {
    const sym = pick(SYMBOLS);
    return {
      level: 'warning' as const,
      message: `High volatility: ${sym} ±${rand(1.5, 4.5).toFixed(2)}% — consider adjusting stops`,
    };
  },
  () => ({
    level: 'warning',
    message: `API rate limit: ${randInt(750, 950)}/1,000 requests (${randInt(75, 95)}%)`,
  }),
  () => ({
    level: 'warning',
    message: `Price feed lag: ${randInt(200, 500)}ms behind ${pick(EXCHANGES)} — stale quotes possible`,
  }),

  // error
  () => {
    const sym = pick(SYMBOLS);
    const reason = pick([
      'insufficient margin',
      'price moved beyond limit',
      'max position size exceeded',
    ] as const);
    return {
      level: 'error' as const,
      message: `Order rejected (${sym}): ${reason}`,
    };
  },
  () => ({
    level: 'error',
    message: `${pick(EXCHANGES)} WS disconnected — reconnect attempt ${randInt(1, 3)}/5`,
  }),
];

let notificationCounter = 0;

export function generateNotificationEvent(): SseEvent<NotificationData> {
  const { level, message } = pick(templates)();

  return {
    type: 'notification',
    data: {
      id: `notif-${++notificationCounter}-${Date.now()}`,
      level,
      message,
      timestamp: new Date().toISOString(),
    },
  };
}

// ---------------------------------------------------------------------------
// Heartbeat
// ---------------------------------------------------------------------------

const startTime = Date.now();

export function generateHeartbeatEvent(): SseEvent<HeartbeatData> {
  return {
    type: 'heartbeat',
    data: {
      timestamp: new Date().toISOString(),
      uptime: Math.floor((Date.now() - startTime) / 1000),
    },
  };
}

export function formatSseMessage(event: SseEvent): string {
  return `event: ${event.type}\ndata: ${JSON.stringify(event.data)}\n\n`;
}
