import { useId, type ReactNode } from 'react';

interface FieldAttributes {
  id: string;
  'aria-describedby'?: string;
  'aria-invalid'?: true;
  className: string;
}
interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: (attributes: FieldAttributes) => ReactNode;
}

export function Field({ label, hint, error, required, children }: FieldProps) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ');
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold text-ink">{label}{required && <span className="text-status-danger"> (required)</span>}</label>
      {children({
        id,
        'aria-describedby': describedBy || undefined,
        'aria-invalid': error ? true : undefined,
        className: `w-full min-h-[44px] rounded-lg border bg-surface px-3 py-2 text-ink placeholder:text-ink-muted ${error ? 'border-status-danger' : 'border-line-strong'}`,
      })}
      {hint && <p id={`${id}-hint`} className="text-sm text-ink-muted">{hint}</p>}
      <div role="alert">{error && <p id={`${id}-error`} className="text-sm text-status-danger">{error}</p>}</div>
    </div>
  );
}
