import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type {
  LiveStreamState,
  SseStatus,
  RawTickerPayload,
  RawNotificationPayload,
  NotificationItem,
} from './types';

const MAX_NOTIFICATIONS = 50;

const initialState: LiveStreamState = {
  status: 'idle',
  tickers: {},
  notifications: [],
  eventCount: 0,
  tickerCount: 0,
  notificationCount: 0,
  lastHeartbeat: null,
  serverUptime: 0,
  error: null,
};

export const liveStreamSlice = createSlice({
  name: 'liveStream',
  initialState,
  reducers: {
    setStatus(state, action: PayloadAction<SseStatus>) {
      state.status = action.payload;
      if (action.payload === 'connected') {
        state.error = null;
      }
    },

    setError(state, action: PayloadAction<string>) {
      state.status = 'error';
      state.error = action.payload;
    },

    tickerReceived(state, action: PayloadAction<RawTickerPayload>) {
      const { symbol, price, change, changePercent, volume } = action.payload;
      const prev = state.tickers[symbol];
      const direction =
        !prev || price === prev.price ? 'flat' : price > prev.price ? 'up' : 'down';

      state.tickers[symbol] = {
        symbol,
        price,
        change,
        changePercent,
        volume,
        direction,
        updatedAt: Date.now(),
      };
      state.eventCount += 1;
      state.tickerCount += 1;
    },

    notificationReceived(state, action: PayloadAction<RawNotificationPayload>) {
      const item: NotificationItem = { ...action.payload };
      state.notifications.unshift(item);
      if (state.notifications.length > MAX_NOTIFICATIONS) {
        state.notifications = state.notifications.slice(0, MAX_NOTIFICATIONS);
      }
      state.eventCount += 1;
      state.notificationCount += 1;
    },

    heartbeatReceived(
      state,
      action: PayloadAction<{ timestamp: string; uptime: number }>,
    ) {
      state.lastHeartbeat = action.payload.timestamp;
      state.serverUptime = action.payload.uptime;
      state.eventCount += 1;
    },

    reset(state) {
      state.status = 'idle';
      state.tickers = {};
      state.notifications = [];
      state.eventCount = 0;
      state.tickerCount = 0;
      state.notificationCount = 0;
      state.lastHeartbeat = null;
      state.serverUptime = 0;
      state.error = null;
    },
  },
});

export const {
  setStatus,
  setError,
  tickerReceived,
  notificationReceived,
  heartbeatReceived,
  reset,
} = liveStreamSlice.actions;
