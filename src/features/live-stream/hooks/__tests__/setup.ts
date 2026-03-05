import { vi } from 'vitest';
import type { ReactNode } from 'react';
import { createElement } from 'react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { liveStreamSlice } from '../../model/liveStreamSlice';

type Listener = (...args: unknown[]) => void;

export class MockEventSource {
  static instances: MockEventSource[] = [];

  url: string;
  readyState = 0;
  private listeners = new Map<string, Listener[]>();
  onerror: ((ev: Event) => void) | null = null;

  constructor(url: string) {
    this.url = url;
    MockEventSource.instances.push(this);
  }

  addEventListener(type: string, cb: Listener) {
    const cbs = this.listeners.get(type) ?? [];
    cbs.push(cb);
    this.listeners.set(type, cbs);
  }

  removeEventListener(type: string, cb: Listener) {
    const cbs = this.listeners.get(type) ?? [];
    this.listeners.set(
      type,
      cbs.filter((fn) => fn !== cb),
    );
  }

  emit(type: string, data?: unknown) {
    const cbs = this.listeners.get(type) ?? [];
    cbs.forEach((cb) => cb(data));
  }

  triggerError() {
    this.onerror?.(new Event('error'));
  }

  close = vi.fn();

  static reset() {
    MockEventSource.instances = [];
  }

  static latest(): MockEventSource {
    return MockEventSource.instances[MockEventSource.instances.length - 1];
  }
}

vi.stubGlobal('EventSource', MockEventSource);

export function createTestStore() {
  return configureStore({
    reducer: { liveStream: liveStreamSlice.reducer },
  });
}

export type TestStore = ReturnType<typeof createTestStore>;

export function createWrapper(store: TestStore) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return createElement(Provider, { store }, children);
  };
}

const RECONNECT_BASE_DELAY_MS = 1_500;
const MAX_RECONNECT_DELAY_MS = 60_000;

export function reconnectDelay(attempt: number): number {
  return Math.min(RECONNECT_BASE_DELAY_MS * Math.pow(2, attempt), MAX_RECONNECT_DELAY_MS);
}

export function triggerErrorAndAdvance(times: number) {
  for (let i = 0; i < times; i++) {
    MockEventSource.latest().triggerError();

    if (i < times - 1) {
      vi.advanceTimersByTime(reconnectDelay(i));
    }
  }
}
