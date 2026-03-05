import { memo, type ReactNode } from 'react';
import type { TickerData } from '../model/types';

interface Props {
  ticker: TickerData;
}

const SYMBOL_ICONS: Record<string, string> = {
  BTC: '₿',
  ETH: 'Ξ',
  SOL: '◎',
  BNB: 'BNB',
  ADA: '₳',
  DOT: '●',
};

function formatPrice(price: number): string {
  if (price >= 1000) return price.toLocaleString('en-US', { maximumFractionDigits: 2 });
  if (price >= 1) return price.toFixed(2);
  return price.toFixed(4);
}

export const TickerCard = memo(function TickerCard({ ticker }: Props): ReactNode {
  const isUp = ticker.direction === 'up';
  const isDown = ticker.direction === 'down';
  const changeColor = isUp ? 'text-up' : isDown ? 'text-down' : 'text-white/50';
  const flashClass =
    ticker.direction !== 'flat'
      ? isUp
        ? 'animate-[priceUp_0.5s_ease-out]'
        : 'animate-[priceDown_0.5s_ease-out]'
      : '';

  return (
    <article
      className={`rounded-xl border border-white/5 bg-surface-card p-4 transition-all ${flashClass}`}
      aria-label={`${ticker.symbol} price ${formatPrice(ticker.price)}`}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/10 text-sm font-bold text-accent"
            aria-hidden="true"
          >
            {SYMBOL_ICONS[ticker.symbol] ?? ticker.symbol[0]}
          </span>
          <div>
            <p className="text-sm font-semibold text-white">{ticker.symbol}</p>
            <p className="text-xs text-white/40">
              Vol: {(ticker.volume / 1000).toFixed(1)}K
            </p>
          </div>
        </div>
        <span className={`text-xs font-medium ${changeColor}`} aria-label="24h change">
          {ticker.changePercent >= 0 ? '+' : ''}
          {ticker.changePercent}%
        </span>
      </div>

      <div className="mt-3">
        <p className="font-mono text-xl font-bold text-white">${formatPrice(ticker.price)}</p>
        <p className={`mt-0.5 font-mono text-xs ${changeColor}`}>
          {ticker.change >= 0 ? '+' : ''}
          {formatPrice(Math.abs(ticker.change))}
        </p>
      </div>

      <div className="mt-2 flex items-center gap-1" aria-hidden="true">
        <span
          className={`h-1.5 w-1.5 rounded-full ${ticker.direction === 'flat' ? 'bg-white/20' : isUp ? 'bg-up' : 'bg-down'}`}
        />
        <span className="text-xs text-white/30">
          {new Date(ticker.updatedAt).toLocaleTimeString()}
        </span>
      </div>
    </article>
  );
});
