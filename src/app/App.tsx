import type { ReactNode } from 'react';
import { ConnectionStatus, MarketTicker, NotificationFeed, EventStats } from '@/features/live-stream';

function AppContent(): ReactNode {
  return (
    <div className="min-h-screen bg-surface px-4 py-6 text-white">
      <header className="mx-auto mb-8 max-w-6xl">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/20">
            <span className="text-lg text-accent" aria-hidden="true">⚡</span>
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">SSE Demo</h1>
            <p className="text-xs text-white/40">Server-Sent Events · React · Fastify</p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
          {/* Left column */}
          <div className="flex flex-col gap-6">
            <MarketTicker />
            <EventStats />
          </div>

          {/* Right column */}
          <div className="flex flex-col gap-4">
            <ConnectionStatus />
            <NotificationFeed />
          </div>
        </div>
      </main>
    </div>
  );
}

export function App(): ReactNode {
  return <AppContent />;
}
