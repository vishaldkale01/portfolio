import type { ArchitectureStage } from '../../types/caseStudy';

export function ArchitectureFlow({ stages }: { stages: readonly ArchitectureStage[] }) {
  return (
    <ol aria-label="Architecture data flow" className="grid gap-2">
      {stages.map((stage, index) => (
        <li key={stage.title} className="min-w-0">
          <div className="grid gap-2 rounded-lg border border-line bg-surface p-4 sm:grid-cols-[minmax(0,10rem)_1fr] sm:items-center">
            <span className="font-mono text-sm font-semibold text-action-text">{stage.title}</span>
            <span className="text-sm leading-relaxed text-ink-muted">{stage.detail}</span>
          </div>
          {index < stages.length - 1 && <div aria-hidden="true" className="py-1 text-center font-mono text-action-text">↓</div>}
        </li>
      ))}
    </ol>
  );
}
