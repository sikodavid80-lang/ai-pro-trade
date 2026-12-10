'use client';

import { useId, type ReactNode } from 'react';
import { Activity, LineChart, ClipboardList } from 'lucide-react';
import { useAppTranslations } from '@/components/custom/i18n-provider';
import { Skeleton } from '@/components/ui/skeleton';
import { formatTickPrice } from '@/lib/locale-format';

export function WorkspaceIntro({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  const { localize } = useAppTranslations();

  return (
    <div className="terminal-intro">
      <div className="min-w-0">
        <p className="terminal-kicker"><Activity aria-hidden="true" />{localize('Trading workspace')}</p>
        <h1>{title}</h1>
        <p className="terminal-intro-copy">{description}</p>
      </div>
      {children}
    </div>
  );
}

export function MarketStatus({ status }: { status: 'live' | 'connecting' | 'offline' }) {
  const { localize } = useAppTranslations();
  const label = status === 'live' ? localize('Feed connected') : status === 'offline' ? localize('Feed offline') : localize('Connecting to feed');

  return (
    <span className="terminal-status" data-status={status} role="status">
      <span className="terminal-status-dot" aria-hidden="true" />
      {label}
    </span>
  );
}

export function WorkspacePanelHeading({ type }: { type: 'market' | 'ticket' }) {
  const { localize } = useAppTranslations();
  const isMarket = type === 'market';
  const Icon = isMarket ? LineChart : ClipboardList;

  return (
    <div className="terminal-panel-heading">
      <span className="terminal-panel-icon"><Icon aria-hidden="true" /></span>
      <h2>{isMarket ? localize('Market overview') : localize('Trade ticket')}</h2>
    </div>
  );
}

const TRACE_LIMIT = 60;
const TRACE_WIDTH = 600;
const TRACE_HEIGHT = 160;

export function TickTrace({ prices, pipSize }: { prices: number[]; pipSize: number }) {
  const { localize, locale } = useAppTranslations();
  const gradientId = useId();
  const recent = prices.slice(-TRACE_LIMIT).filter(Number.isFinite);
  const hasTrace = recent.length > 1;
  const low = hasTrace ? Math.min(...recent) : 0;
  const high = hasTrace ? Math.max(...recent) : 0;
  const range = high - low;
  const lowLabel = formatTickPrice(low, pipSize, locale);
  const highLabel = formatTickPrice(high, pipSize, locale);
  const points = recent.map((price, index) => {
    const fraction = range ? (high - price) / range : 0.5;
    return `${(index * TRACE_WIDTH / Math.max(1, recent.length - 1)).toFixed(2)} ${(9 + fraction * (TRACE_HEIGHT - 18)).toFixed(2)}`;
  });
  const line = points.join(' L ');

  return (
    <figure className="terminal-trace">
      <figcaption className="terminal-trace-caption">
        <span>{localize('Tick history')}</span>
        {hasTrace && <span>{localize('{{count}} ticks', { count: recent.length })}</span>}
      </figcaption>
      <div className="terminal-trace-plot">
        {hasTrace ? (
          <svg
            viewBox={`0 0 ${TRACE_WIDTH} ${TRACE_HEIGHT}`}
            preserveAspectRatio="none"
            role="img"
            aria-label={localize('Price range: {{low}}–{{high}}', {
              low: lowLabel,
              high: highLabel,
            })}
          >
            <defs>
              <linearGradient id={gradientId} x2="0" y2="1">
                <stop stopColor="currentColor" stopOpacity=".29" />
                <stop offset="1" stopColor="currentColor" stopOpacity=".015" />
              </linearGradient>
            </defs>
            <path d={`M ${line} L ${TRACE_WIDTH} ${TRACE_HEIGHT} H 0 Z`} fill={`url(#${gradientId})`} />
            <path d={`M ${line}`} fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          </svg>
        ) : (
          <span className="terminal-trace-empty">{localize('Waiting for ticks')}</span>
        )}
      </div>
      {hasTrace && (
        <div className="terminal-trace-range" aria-hidden="true">
          <span>{localize('Low')} <strong>{lowLabel}</strong></span>
          <span>{localize('High')} <strong>{highLabel}</strong></span>
        </div>
      )}
    </figure>
  );
}

export function WorkspaceSkeleton({ status }: { status: 'live' | 'connecting' | 'offline' }) {
  const { localize } = useAppTranslations();

  return (
    <div className="terminal-grid" aria-busy={status !== 'offline'}>
      <section className="terminal-panel">
        <WorkspacePanelHeading type="market" />
        <div className="terminal-panel-body space-y-4">
          <Skeleton className="h-11 w-full" aria-hidden="true" />
          <TickTrace prices={[]} pipSize={0} />
          <p className="text-sm text-muted-foreground" role="status">
            {status === 'offline' ? localize('Market data is unavailable. Refresh to reconnect.') : localize('Waiting for market data')}
          </p>
          {status === 'offline' && (
            <button type="button" className="terminal-reconnect" onClick={() => window.location.reload()}>
              {localize('Refresh')}
            </button>
          )}
        </div>
      </section>
      <section className="terminal-panel hidden lg:block">
        <WorkspacePanelHeading type="ticket" />
        <div className="terminal-panel-body space-y-5" aria-hidden="true">
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </section>
    </div>
  );
}
