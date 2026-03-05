export type SseStatus = 'idle' | 'connecting' | 'connected' | 'disconnected' | 'reconnecting' | 'error';
export type NotificationLevel = 'info' | 'warning' | 'error' | 'success';

export interface TickerData {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  direction: 'up' | 'down' | 'flat';
  updatedAt: number;
}

export interface NotificationItem {
  id: string;
  level: NotificationLevel;
  message: string;
  timestamp: string;
}

export interface LiveStreamState {
  status: SseStatus;
  tickers: Record<string, TickerData>;
  notifications: NotificationItem[];
  eventCount: number;
  tickerCount: number;
  notificationCount: number;
  lastHeartbeat: string | null;
  serverUptime: number;
  error: string | null;
}

// SSE wire format from server
export interface RawTickerPayload {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
}

export interface RawNotificationPayload {
  id: string;
  level: NotificationLevel;
  message: string;
  timestamp: string;
}

export interface RawHeartbeatPayload {
  timestamp: string;
  uptime: number;
}

export interface RawConnectedPayload {
  timestamp: string;
  message: string;
}
