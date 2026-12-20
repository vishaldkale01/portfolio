import type { CaseStudy } from '../types/caseStudy';

// Editorial content based on the owner's supplied scope and the public TradeStacks engine README.
// Not a substitute for admin-managed portfolio records or measured results.
export const caseStudies: readonly CaseStudy[] = [
  {
    slug: 'tradestacks',
    title: 'TradeStacks',
    domain: 'Algorithmic trading infrastructure',
    summary: 'An asynchronous Python system for market-data ingestion, strategy analysis, risk gating, paper execution and deterministic replay.',
    context: 'Trading research requires a reliable path from broker market data to signal analysis, risk decisions and execution simulation. The system is independently developed to evaluate ideas using both streaming and recorded market data.',
    stack: ['Python', 'FastAPI', 'Upstox REST / WebSocket', 'Redis', 'MongoDB', 'DuckDB', 'PyArrow'],
    architecture: [
      { title: 'Ingest', detail: 'Upstox market data or recorded-session replay' },
      { title: 'Analyze', detail: 'Candle aggregation, indicators and strategy filters' },
      { title: 'Control risk', detail: 'Risk engine checks and session limits' },
      { title: 'Execute in simulation', detail: 'Paper fills, position lifecycle and exit tracking' },
      { title: 'Persist & replay', detail: 'Redis state, MongoDB records and Parquet sessions' },
    ],
    decisions: [
      { title: 'Separate research from live order routing', rationale: 'The public control API permits paper and virtual execution only; real-time market data does not imply real broker orders.', tradeoff: 'Paper fills estimate execution behavior but cannot establish live execution readiness.' },
      { title: 'Make replay reproducible', rationale: 'A shared clock abstraction and recorded market-data sessions support deterministic replays with the same analysis pipeline.', tradeoff: 'Recording depth and tick streams increases storage and replay-processing requirements.' },
      { title: 'Separate risk and persistence concerns', rationale: 'Risk checks guard candidate entries before simulated fills, while bounded persistence queues keep storage operations off the core tick path.', tradeoff: 'The system must monitor queue durability and reconcile incomplete state after failure.' },
    ],
    outcomes: [
      'Documented modular signal analysis, risk controls, simulated execution and position-state management.',
      'Shared replay and streaming research path with recorded market-data sessions.',
      'Public inspection and control interfaces for the paper-mode research system.',
    ],
    limitations: 'The public engine is paper/virtual research only. Live broker order execution is not enabled or certified; no verified profitability, latency or strategy-performance figures are claimed.',
    sources: [
      { label: 'Public engine repository and architecture', href: 'https://github.com/vishaldkale01/tradestack-algo-engine' },
      { label: 'TradeStacks website', href: 'https://tradestacks.dev/' },
    ],
  },
  {
    slug: 'event-driven-backend',
    title: 'Event-driven backend',
    domain: 'Node.js microservices',
    summary: 'Backend microservices built around Kafka, Redis and PostgreSQL with row-level security for scoped data access.',
    context: 'The architecture addresses asynchronous event processing, fast access to transient or cached state, and durable relational storage with scoped database access. The owner supplied the high-level system design; implementation-specific service boundaries are not publicly documented here.',
    stack: ['Node.js', 'Kafka', 'Redis', 'PostgreSQL', 'Row-level security'],
    architecture: [
      { title: 'Event stream', detail: 'Kafka carries events through the backend' },
      { title: 'Processing services', detail: 'Node.js microservices handle events' },
      { title: 'Fast state access', detail: 'Redis supports low-latency state access' },
      { title: 'Durable data', detail: 'PostgreSQL persists data with row-level access controls' },
    ],
    decisions: [
      { title: 'Asynchronous event processing', rationale: 'Kafka is the event transport in the described architecture, separating producers from event-consuming services.', tradeoff: 'Asynchronous delivery introduces ordering, duplicate-processing and consistency considerations.' },
      { title: 'Separate hot state from durable data', rationale: 'Redis and PostgreSQL serve distinct state-access and persistence responsibilities.', tradeoff: 'Cache invalidation and recovery require explicit consistency rules; specific implementations are not disclosed.' },
      { title: 'Database-level access control', rationale: 'PostgreSQL row-level security is used to scope access to rows.', tradeoff: 'Policy correctness and connection-context handling must be verified; no policy details are published.' },
    ],
    outcomes: [
      'An owner-described architecture using event streaming, caching and relational persistence.',
      'Backend responsibility separation and row-level data-access control.',
    ],
    limitations: 'This is a high-level description based on the owner’s supplied architecture. Throughput, latency, availability and operational results have not been provided; no client code, identities or metrics are published.',
    sources: [],
  },
];
