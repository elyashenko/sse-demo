import type { ReactNode } from 'react';
import { useAppSelector } from '@/app/store';
import { selectNotifications, selectStatus } from '../model/selectors';
import type { NotificationLevel } from '../model/types';

const LEVEL_CONFIG: Record<
  NotificationLevel,
  { icon: string; bar: string; text: string; bg: string }
> = {
  info: {
    icon: 'ℹ',
    bar: 'bg-accent',
    text: 'text-accent',
    bg: 'bg-accent/5',
  },
  success: {
    icon: '✓',
    bar: 'bg-up',
    text: 'text-up',
    bg: 'bg-up/5',
  },
  warning: {
    icon: '⚠',
    bar: 'bg-warn',
    text: 'text-warn',
    bg: 'bg-warn/5',
  },
  error: {
    icon: '✕',
    bar: 'bg-down',
    text: 'text-down',
    bg: 'bg-down/5',
  },
};

export function NotificationFeed(): ReactNode {
  const notifications = useAppSelector(selectNotifications);
  const status = useAppSelector(selectStatus);

  return (
    <section aria-labelledby="notifications-heading" className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 id="notifications-heading" className="text-sm font-semibold text-white/80">
          Notifications
        </h2>
        {notifications.length > 0 && (
          <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-white/40">
            {notifications.length}
          </span>
        )}
      </div>

      <div
        className="flex max-h-[420px] flex-col gap-2 overflow-y-auto pr-1"
        role="log"
        aria-live="polite"
        aria-label="Live notification feed"
      >
        {notifications.length === 0 && (
          <div className="rounded-xl border border-white/5 bg-surface-card px-4 py-8 text-center">
            <p className="text-sm text-white/30">
              {status === 'connecting' ? 'Awaiting events…' : 'No notifications yet'}
            </p>
          </div>
        )}

        {notifications.map((n) => {
          const cfg = LEVEL_CONFIG[n.level];
          return (
            <article
              key={n.id}
              className={`flex items-start gap-3 rounded-xl border border-white/5 ${cfg.bg} p-3 animate-slide-down`}
              aria-label={`${n.level}: ${n.message}`}
            >
              <div className={`mt-0.5 h-full w-0.5 flex-shrink-0 self-stretch rounded-full ${cfg.bar}`} aria-hidden="true" />
              <span
                className={`flex-shrink-0 text-xs font-bold ${cfg.text}`}
                aria-hidden="true"
              >
                {cfg.icon}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs leading-relaxed text-white/80">{n.message}</p>
                <time
                  className="mt-1 block text-xs text-white/30"
                  dateTime={n.timestamp}
                >
                  {new Date(n.timestamp).toLocaleTimeString()}
                </time>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
