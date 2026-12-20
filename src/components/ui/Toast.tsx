import type { StatusTone } from '../../types/designSystem';
import { Tag } from './Tag';
import { Button } from '../Button';

export function Toast({ message, tone = 'info', onDismiss }: {
  message: string; tone?: StatusTone; onDismiss?: () => void;
}) {
  return (
    <div className={message ? 'flex flex-wrap items-center gap-3 rounded-lg border border-line-strong bg-surface p-3' : ''}>
      <div role={tone === 'danger' ? 'alert' : 'status'} className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
        {message && <><Tag tone={tone}>{tone === 'neutral' ? 'Notice' : tone === 'danger' ? 'Error' : tone === 'info' ? 'Info' : tone === 'success' ? 'Success' : 'Warning'}</Tag><p className="min-w-0 break-words text-sm text-ink">{message}</p></>}
      </div>
      {message && onDismiss && <Button type="button" variant="secondary" size="sm" onClick={onDismiss}>Dismiss</Button>}
    </div>
  );
}
