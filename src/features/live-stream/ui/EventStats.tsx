import type { ReactNode } from 'react';
import { useAppSelector } from '@/app/store';
import {
  selectEventCount,
  selectTickerCount,
  selectNotificationCount,
  selectStatus,
} from '../model/selectors';

interface StatItemProps {
  label: string;
  value: string | number;
  sublabel?: string;
}

function StatItem({ label, value, sublabel }: StatItemProps): ReactNode {
  return (
    <div className="flex flex-col gap-0.5 rounded-lg bg-surface-muted px-3 py-2">
      <span className="text-xs text-white/40">{label}</span>
      <span className="font-mono text-lg font-bold text-white">{value}</span>
      {sublabel && <span className="text-xs text-white/30">{sublabel}</span>}
    </div>
  );
}

export function EventStats(): ReactNode {
  const eventCount = useAppSelector(selectEventCount);
  const tickerCount = useAppSelector(selectTickerCount);
  const notificationCount = useAppSelector(selectNotificationCount);
  const status = useAppSelector(selectStatus);

  return (
    <section
      aria-labelledby="stats-heading"
      className="rounded-xl border border-white/5 bg-surface-card p-4"
    >
      <h2 id="stats-heading" className="mb-3 text-xs font-semibold uppercase tracking-widest text-white/40">
        Stream Stats
      </h2>
      <div className="grid grid-cols-3 gap-2">
        <StatItem
          label="Total events"
          value={eventCount.toLocaleString()}
          sublabel="since connect"
        />
        <StatItem
          label="Ticker updates"
          value={tickerCount.toLocaleString()}
          sublabel="~1.25/sec"
        />
        <StatItem
          label="Notifications"
          value={notificationCount > 0 ? notificationCount.toLocaleString() : '—'}
          sublabel="~0.25/sec"
        />
      </div>
      {status === 'connected' && (
        <p className="mt-3 text-center text-xs text-white/20">
          Streaming via <span className="font-mono">text/event-stream</span>
        </p>
      )}
    </section>
  );
}
