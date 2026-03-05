import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useSseStream } from '../useSseStream';
import { MockEventSource, createTestStore, createWrapper } from './setup';

describe('useSseStream — отключение и очистка', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    MockEventSource.reset();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('disconnect() останавливает цикл переподключений', () => {
    const store = createTestStore();
    const { result } = renderHook(() => useSseStream(), {
      wrapper: createWrapper(store),
    });

    act(() => {
      MockEventSource.instances[0].triggerError();
    });

    expect(store.getState().liveStream.status).toBe('reconnecting');

    act(() => {
      result.current.disconnect();
    });

    expect(store.getState().liveStream.status).toBe('disconnected');
    const instanceCount = MockEventSource.instances.length;

    act(() => {
      vi.advanceTimersByTime(60_000);
    });

    expect(MockEventSource.instances).toHaveLength(instanceCount);
  });

  it('disconnect() ставит статус disconnected, а не reconnecting', () => {
    const store = createTestStore();
    const { result } = renderHook(() => useSseStream(), {
      wrapper: createWrapper(store),
    });

    act(() => {
      MockEventSource.instances[0].emit('connected');
    });

    expect(store.getState().liveStream.status).toBe('connected');

    act(() => {
      result.current.disconnect();
    });

    expect(store.getState().liveStream.status).toBe('disconnected');
  });

  it('закрывает EventSource при размонтировании компонента', () => {
    const store = createTestStore();
    const { unmount } = renderHook(() => useSseStream(), {
      wrapper: createWrapper(store),
    });

    const es = MockEventSource.instances[0];

    unmount();

    expect(es.close).toHaveBeenCalled();
    expect(store.getState().liveStream.status).toBe('disconnected');
  });

  it('очищает таймер реконнекта при размонтировании', () => {
    const store = createTestStore();
    const { unmount } = renderHook(() => useSseStream(), {
      wrapper: createWrapper(store),
    });

    act(() => {
      MockEventSource.instances[0].triggerError();
    });

    unmount();

    const instanceCount = MockEventSource.instances.length;

    act(() => {
      vi.advanceTimersByTime(60_000);
    });

    expect(MockEventSource.instances).toHaveLength(instanceCount);
  });
});
