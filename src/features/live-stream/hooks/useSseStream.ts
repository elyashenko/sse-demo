import { useCallback, useEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/store';
import {
  setStatus,
  setError,
  tickerReceived,
  notificationReceived,
  heartbeatReceived,
} from '../model/liveStreamSlice';
import { selectStatus } from '../model/selectors';
import type {
  RawTickerPayload,
  RawNotificationPayload,
  RawHeartbeatPayload,
} from '../model/types';

const SSE_URL = '/api/events';
const MAX_RECONNECT_ATTEMPTS = 5;
const RECONNECT_BASE_DELAY_MS = 1_500;
const MAX_RECONNECT_DELAY_MS = 60_000;

export function useSseStream() {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectStatus);
  const esRef = useRef<EventSource | null>(null);
  const attemptsRef = useRef(0);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const disconnect = useCallback(() => {
    if (reconnectTimerRef.current) {
      clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
    if (esRef.current) {
      esRef.current.close();
      esRef.current = null;
    }
    dispatch(setStatus('disconnected'));
  }, [dispatch]);

  const openConnection = useCallback(() => {
    if (reconnectTimerRef.current) {
      clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
    if (esRef.current) {
      esRef.current.close();
    }

    dispatch(setStatus('connecting'));

    const es = new EventSource(SSE_URL);
    esRef.current = es;

    es.addEventListener('connected', () => {
      dispatch(setStatus('connected'));
      attemptsRef.current = 0;
    });

    es.addEventListener('ticker', (e: MessageEvent<string>) => {
      try {
        const payload = JSON.parse(e.data) as RawTickerPayload;
        dispatch(tickerReceived(payload));
      } catch {
        // malformed event — skip silently
      }
    });

    es.addEventListener('notification', (e: MessageEvent<string>) => {
      try {
        const payload = JSON.parse(e.data) as RawNotificationPayload;
        dispatch(notificationReceived(payload));
      } catch {
        // malformed event — skip silently
      }
    });

    es.addEventListener('heartbeat', (e: MessageEvent<string>) => {
      try {
        const payload = JSON.parse(e.data) as RawHeartbeatPayload;
        dispatch(heartbeatReceived(payload));
      } catch {
        // malformed event — skip silently
      }
    });

    es.onerror = () => {
      es.close();
      esRef.current = null;

      attemptsRef.current += 1;

      if (attemptsRef.current > MAX_RECONNECT_ATTEMPTS) {
        dispatch(setError(`Connection failed after ${MAX_RECONNECT_ATTEMPTS} attempts`));
        return;
      }

      const delay = Math.min(
        RECONNECT_BASE_DELAY_MS * Math.pow(2, attemptsRef.current - 1),
        MAX_RECONNECT_DELAY_MS,
      );
      dispatch(setStatus('reconnecting'));

      reconnectTimerRef.current = setTimeout(() => {
        openConnection();
      }, delay);
    };
  }, [dispatch]);

  const connect = useCallback(() => {
    attemptsRef.current = 0;
    openConnection();
  }, [openConnection]);

  // Auto-connect on mount, disconnect on unmount
  useEffect(() => {
    connect();
    return () => {
      disconnect();
    };
    // connect and disconnect are stable (useCallback with no deps that change)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { status, connect, disconnect };
}
