import type { ReactNode } from 'react';
import { Button } from '../Button';

interface SectionFeedbackProps {
  label: string;
  status: 'loading' | 'error' | 'empty';
  retry?: () => void;
  children?: ReactNode;
}

export function SectionFeedback({ label, status, retry, children }: SectionFeedbackProps) {
  return (
    <div className="card space-y-3 text-left" aria-busy={status === 'loading'}>
      <h3 className="text-base font-semibold">{label}</h3>
      {status === 'loading' && (
        <div role="status" aria-live="polite" className="space-y-2">
          <p className="text-sm text-ink-muted">Loading {label.toLowerCase()}…</p>
          <div aria-hidden="true" className="h-3 w-3/4 rounded bg-surface-raised motion-safe:animate-pulse" />
          <div aria-hidden="true" className="h-3 w-1/2 rounded bg-surface-raised motion-safe:animate-pulse" />
        </div>
      )}
      {status === 'error' && (
        <>
          <p role="alert" className="text-sm text-status-danger">Unable to load {label.toLowerCase()}.</p>
          {retry && <Button type="button" variant="secondary" size="sm" onClick={retry}>Retry {label.toLowerCase()}</Button>}
        </>
      )}
      {status === 'empty' && <p className="text-sm text-ink-muted">{children || 'No items to display yet.'}</p>}
    </div>
  );
}
