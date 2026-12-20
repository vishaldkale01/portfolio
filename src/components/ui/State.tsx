import { Button } from '../Button';
import { LoadingSpinner } from '../LoadingSpinner';
import { Card } from './Card';

export function State({ kind, title, description, onRetry }: {
  kind: 'loading' | 'empty' | 'error'; title: string; description?: string; onRetry?: () => void;
}) {
  return (
    <Card className="space-y-3 text-center">
      <div role={kind === 'error' ? 'alert' : 'status'} className="space-y-2">
        {kind === 'loading' && <LoadingSpinner decorative className="text-action-text" />}
        <h3 className={`font-semibold ${kind === 'error' ? 'text-status-danger' : 'text-ink'}`}>{title}</h3>
        {description && <p className="text-sm text-ink-muted">{description}</p>}
      </div>
      {onRetry && kind === 'error' && <Button type="button" variant="secondary" onClick={onRetry}>Try again</Button>}
    </Card>
  );
}
