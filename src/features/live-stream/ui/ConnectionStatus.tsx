import type { ReactNode } from 'react';
import { useAppSelector } from '@/app/store';
import { selectStatus, selectError, selectLastHeartbeat, selectServerUptime } from '../model/selectors';
import { useSseStream } from '../hooks/useSseStream';
import type { SseStatus } from '../model/types';

const STATUS_CONFIG: Record<SseStatus, { label: string; dot: string; badge: string }> = {
  idle: {
    label: 'Idle',
    dot: 'bg-gray-400',
    badge: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  },
  connecting: {
    label: 'Connecting…',
    dot: 'bg-accent animate-pulse',
    badge: 'bg-accent/10 text-accent border-accent/30',
  },
  connected: {
    label: 'Live',
    dot: 'bg-up animate-pulse',
    badge: 'bg-up/10 text-up border-up/30',
  },
  disconnected: {
    label: 'Disconnected',
    dot: 'bg-gray-400',
    badge: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  },
  reconnecting: {
    label: 'Reconnecting…',
    dot: 'bg-warn animate-pulse',
    badge: 'bg-warn/10 text-warn border-warn/30',
  },
  error: {
    label: 'Error',
    dot: 'bg-down',
    badge: 'bg-down/10 text-down border-down/30',
  },
};

function formatUptime(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return `${h}h ${m}m`;
}

export function ConnectionStatus(): ReactNode {
  const status = useAppSelector(selectStatus);
  const error = useAppSelector(selectError);
  const lastHeartbeat = useAppSelector(selectLastHeartbeat);
  const serverUptime = useAppSelector(selectServerUptime);
  const { connect, disconnect } = useSseStream();

  const cfg = STATUS_CONFIG[status];

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-white/5 bg-surface-card p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-white/40">
          Connection
        </h2>
        <span
          className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${cfg.badge}`}
          role="status"
          aria-live="polite"
        >
          <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} aria-hidden="true" />
          {cfg.label}
        </span>
      </div>

      {error && (
        <p className="rounded-lg bg-down/10 px-3 py-2 text-xs text-down" role="alert">
          {error}
        </p>
      )}

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-lg bg-surface-muted px-3 py-2">
          <span className="text-white/40">Endpoint</span>
          <p className="mt-0.5 font-mono text-white/80 truncate">/api/events</p>
        </div>
        <div className="rounded-lg bg-surface-muted px-3 py-2">
          <span className="text-white/40">Transport</span>
          <p className="mt-0.5 font-mono text-white/80">EventSource</p>
        </div>
        {lastHeartbeat && (
          <div className="rounded-lg bg-surface-muted px-3 py-2">
            <span className="text-white/40">Last heartbeat</span>
            <p className="mt-0.5 font-mono text-white/80">
              {new Date(lastHeartbeat).toLocaleTimeString()}
            </p>
          </div>
        )}
        {serverUptime > 0 && (
          <div className="rounded-lg bg-surface-muted px-3 py-2">
            <span className="text-white/40">Server uptime</span>
            <p className="mt-0.5 font-mono text-white/80">{formatUptime(serverUptime)}</p>
          </div>
        )}
      </div>

      <div className="flex gap-2">
        <button
          onClick={connect}
          disabled={status === 'connected' || status === 'connecting'}
          className="flex-1 rounded-lg bg-accent/20 px-3 py-1.5 text-xs font-medium text-accent transition hover:bg-accent/30 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Connect
        </button>
        <button
          onClick={disconnect}
          disabled={status === 'disconnected' || status === 'idle' || status === 'error'}
          className="flex-1 rounded-lg bg-white/5 px-3 py-1.5 text-xs font-medium text-white/60 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Disconnect
        </button>
      </div>
    </div>
  );
}
