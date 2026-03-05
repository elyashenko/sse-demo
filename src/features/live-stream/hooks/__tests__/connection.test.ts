import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useSseStream } from '../useSseStream';
import { MockEventSource, createTestStore, createWrapper } from './setup';

describe('useSseStream — подключение', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    MockEventSource.reset();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('автоматически подключается при маунте и ставит статус connecting', () => {
    const store = createTestStore();
    renderHook(() => useSseStream(), { wrapper: createWrapper(store) });

    expect(MockEventSource.instances).toHaveLength(1);
    expect(store.getState().liveStream.status).toBe('connecting');
  });

  it('переходит в статус connected при получении события connected от сервера', () => {
    const store = createTestStore();
    renderHook(() => useSseStream(), { wrapper: createWrapper(store) });

    act(() => {
      MockEventSource.instances[0].emit('connected');
    });

    expect(store.getState().liveStream.status).toBe('connected');
  });
});
