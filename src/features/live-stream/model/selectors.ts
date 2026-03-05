import type { RootState } from '@/app/store';

export const selectStatus = (state: RootState) => state.liveStream.status;
export const selectTickers = (state: RootState) => state.liveStream.tickers;
export const selectNotifications = (state: RootState) => state.liveStream.notifications;
export const selectEventCount = (state: RootState) => state.liveStream.eventCount;
export const selectTickerCount = (state: RootState) => state.liveStream.tickerCount;
export const selectNotificationCount = (state: RootState) => state.liveStream.notificationCount;
export const selectLastHeartbeat = (state: RootState) => state.liveStream.lastHeartbeat;
export const selectServerUptime = (state: RootState) => state.liveStream.serverUptime;
export const selectError = (state: RootState) => state.liveStream.error;
