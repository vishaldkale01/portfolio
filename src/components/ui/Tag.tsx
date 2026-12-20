import type { ReactNode } from 'react';
import type { StatusTone } from '../../types/designSystem';

const tones: Record<StatusTone, string> = {
  neutral: 'text-ink-muted border-line-strong',
  info: 'text-action-text border-action-text',
  success: 'text-status-success border-status-success',
  warning: 'text-status-warning border-status-warning',
  danger: 'text-status-danger border-status-danger',
};

export function Tag({ children, tone = 'neutral' }: { children: ReactNode; tone?: StatusTone }) {
  return <span className={`inline-flex max-w-full items-center rounded-md border bg-surface px-2 py-1 text-xs font-semibold break-words ${tones[tone]}`}>{children}</span>;
}
