import { Tag } from '../ui/Tag';

export function EngineeringHighlights() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <article className="flex flex-col rounded-xl border border-line bg-surface p-5 sm:p-7">
        <div className="flex flex-wrap gap-2"><Tag tone="info">Python</Tag><Tag>Trading infrastructure</Tag></div>
        <h3 className="mt-5 text-2xl font-semibold text-ink">TradeStacks</h3>
        <p className="mt-3 leading-relaxed text-ink-muted">A solo-developed algorithmic trading system covering live market data, broker APIs, WebSockets, order execution, risk management and backtesting.</p>
        <div className="mt-5 rounded-lg border border-line bg-canvas p-3 font-mono text-xs leading-6 text-ink">Market data → Strategy → Risk → Execution</div>
        <a href="https://tradestacks.dev/" target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex min-h-[44px] items-center pt-4 text-sm font-semibold text-action-text underline underline-offset-4">Visit TradeStacks ↗</a>
      </article>
      <article className="flex flex-col rounded-xl border border-line bg-surface p-5 sm:p-7">
        <div className="flex flex-wrap gap-2"><Tag tone="info">Node.js</Tag><Tag>Microservices</Tag></div>
        <h3 className="mt-5 text-2xl font-semibold text-ink">Event-driven backend</h3>
        <p className="mt-3 leading-relaxed text-ink-muted">Backend microservices built around Kafka, Redis and PostgreSQL, with row-level security for scoped access to data.</p>
        <div className="mt-5 rounded-lg border border-line bg-canvas p-3 font-mono text-xs leading-6 text-ink">Kafka → Redis → PostgreSQL / RLS</div>
        <p className="mt-4 text-sm text-ink-muted">Focus: event processing, data access and service boundaries.</p>
      </article>
    </div>
  );
}
