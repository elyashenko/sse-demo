import type { ReactNode } from 'react';
import { useAppSelector } from '@/app/store';
import { selectTickers, selectStatus } from '../model/selectors';
import { TickerCard } from './TickerCard';

const SYMBOLS_ORDER = ['BTC', 'ETH', 'SOL', 'BNB', 'ADA', 'DOT'];

export function MarketTicker(): ReactNode {
  const tickers = useAppSelector(selectTickers);
  const status = useAppSelector(selectStatus);

  const orderedTickers = SYMBOLS_ORDER.map((sym) => tickers[sym]).filter(Boolean);

  return (
    <section aria-labelledby="market-heading">
      <div className="mb-4 flex items-center justify-between">
        <h2 id="market-heading" className="text-sm font-semibold text-white/80">
          Market Ticker
        </h2>
        <span className="text-xs text-white/30">
          {orderedTickers.length}/{SYMBOLS_ORDER.length} symbols
        </span>
      </div>

      {status === 'connecting' && orderedTickers.length === 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {SYMBOLS_ORDER.map((sym) => (
            <div
              key={sym}
              className="h-28 animate-pulse rounded-xl border border-white/5 bg-surface-card"
              aria-hidden="true"
            />
          ))}
        </div>
      )}

      {orderedTickers.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3" role="list">
          {orderedTickers.map((ticker) => (
            <li key={ticker.symbol}>
              <TickerCard ticker={ticker} />
            </li>
          ))}
        </ul>
      )}

      {(status === 'disconnected' || status === 'reconnecting' || status === 'error') && orderedTickers.length === 0 && (
        <div className="rounded-xl border border-white/5 bg-surface-card px-6 py-10 text-center">
          <p className="text-sm text-white/40">No data — connect to start streaming</p>
        </div>
      )}
    </section>
  );
}
