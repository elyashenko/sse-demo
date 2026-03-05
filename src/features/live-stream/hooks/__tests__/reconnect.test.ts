import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useSseStream } from '../useSseStream';
import {
  MockEventSource,
  createTestStore,
  createWrapper,
  triggerErrorAndAdvance,
  reconnectDelay,
} from './setup';

describe('useSseStream — реконнект', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    MockEventSource.reset();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('переподключается с экспоненциальным backoff при ошибке', () => {
    const store = createTestStore();
    renderHook(() => useSseStream(), { wrapper: createWrapper(store) });

    act(() => {
      MockEventSource.instances[0].triggerError();
    });

    expect(store.getState().liveStream.status).toBe('reconnecting');
    expect(MockEventSource.instances).toHaveLength(1);

    act(() => {
      vi.advanceTimersByTime(1500);
    });

    expect(MockEventSource.instances).toHaveLength(2);
    expect(store.getState().liveStream.status).toBe('connecting');
  });

  it('переходит в статус error после исчерпания всех попыток', () => {
    const store = createTestStore();
    renderHook(() => useSseStream(), { wrapper: createWrapper(store) });

    act(() => {
      triggerErrorAndAdvance(5);
    });

    act(() => {
      MockEventSource.latest().triggerError();
    });

    expect(store.getState().liveStream.status).toBe('error');
    expect(store.getState().liveStream.error).toMatch(/failed after 5 attempts/);
  });

  it('ручной connect() отменяет отложенный таймер реконнекта', () => {
    const store = createTestStore();
    const { result } = renderHook(() => useSseStream(), {
      wrapper: createWrapper(store),
    });

    act(() => {
      MockEventSource.instances[0].triggerError();
    });

    expect(store.getState().liveStream.status).toBe('reconnecting');

    act(() => {
      result.current.connect();
    });

    expect(store.getState().liveStream.status).toBe('connecting');
    const instanceCountBeforeTimer = MockEventSource.instances.length;

    act(() => {
      vi.advanceTimersByTime(10_000);
    });

    expect(MockEventSource.instances).toHaveLength(instanceCountBeforeTimer);
  });

  it('ручной connect() сбрасывает счётчик попыток', () => {
    const store = createTestStore();
    const { result } = renderHook(() => useSseStream(), {
      wrapper: createWrapper(store),
    });

    act(() => {
      triggerErrorAndAdvance(3);
    });

    act(() => {
      vi.advanceTimersByTime(reconnectDelay(2));
    });

    act(() => {
      result.current.connect();
    });

    act(() => {
      triggerErrorAndAdvance(5);
    });

    act(() => {
      MockEventSource.latest().triggerError();
    });

    expect(store.getState().liveStream.status).toBe('error');
  });

  it('задержка реконнекта ограничена 60 секундами (cap)', () => {
    expect(reconnectDelay(0)).toBe(1_500);
    expect(reconnectDelay(1)).toBe(3_000);
    expect(reconnectDelay(5)).toBe(48_000);
    expect(reconnectDelay(6)).toBe(60_000);
    expect(reconnectDelay(10)).toBe(60_000);
  });
});
