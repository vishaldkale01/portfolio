import { Link } from 'react-router-dom';
import type { HeroCopy } from '../../types/home';

export function HeroSection({ title, subtitle, description }: HeroCopy) {
  return (
    <section aria-labelledby="hero-title" className="border-b border-line bg-surface">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.25fr_0.75fr] lg:items-center lg:gap-16 lg:px-8 lg:py-24">
        <div className="min-w-0">
          <p className="mb-5 font-mono text-xs font-semibold leading-relaxed text-action-text sm:text-sm">{subtitle}</p>
          <h1 id="hero-title" className="max-w-3xl text-[2.5rem] font-bold leading-[1.08] tracking-[-0.045em] text-ink sm:text-5xl lg:text-6xl">{title}</h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">{description}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/projects" className="button-primary gap-2">Explore projects <span aria-hidden="true">↗</span></Link>
            <Link to="/contact" className="button-secondary">Get in touch</Link>
          </div>
        </div>
        <aside aria-label="Engineering focus" className="min-w-0 rounded-2xl border border-line bg-canvas p-4 sm:p-6">
          <h2 className="mb-4 text-sm font-semibold text-ink">Systems I work on</h2>
          <div className="rounded-xl border border-line bg-surface p-4">
            <p className="font-mono text-xs font-semibold text-action-text">Trading infrastructure / Python</p>
            <ol className="mt-4 grid gap-2 text-sm text-ink">
              {['Market data & WebSockets', 'Strategy & risk management', 'Paper execution & broker APIs'].map((stage, index) => (
                <li key={stage} className="flex items-center gap-3 rounded-lg border border-line bg-canvas p-3">
                  <span aria-hidden="true" className="font-mono text-xs text-action-text">{index + 1}</span><span>{stage}</span>
                </li>
              ))}
            </ol>
            <p className="mt-3 text-xs leading-relaxed text-ink-muted">Backtesting and paper execution with live market data.</p>
          </div>
          <div className="mt-3 rounded-xl border border-line bg-surface p-4">
            <p className="font-mono text-xs font-semibold text-action-text">Event-driven services / Node.js</p>
            <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-xs text-ink" aria-label="Kafka to Redis to PostgreSQL">
              {['Kafka', 'Redis', 'PostgreSQL'].map((item, i) => <span key={item} className="flex items-center gap-2">{i > 0 && <span aria-hidden="true" className="text-ink-muted">→</span>}<span className="rounded border border-line-strong px-2 py-1.5">{item}</span></span>)}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-ink-muted">Asynchronous processing and row-level security.</p>
          </div>
        </aside>
      </div>
    </section>
  );
}
