import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react';

export interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
  disabled?: boolean;
}

export function Tabs({ items, value, onChange, label }: {
  items: TabItem[]; value: string; onChange: (id: string) => void; label: string;
}) {
  const id = useId();
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const enabled = items.filter(item => !item.disabled);
  const selected = enabled.find(item => item.id === value) ?? enabled[0];

  function navigate(event: KeyboardEvent<HTMLButtonElement>, current: string) {
    const index = enabled.findIndex(item => item.id === current);
    let next: number;
    switch (event.key) {
      case 'ArrowRight': next = (index + 1) % enabled.length; break;
      case 'ArrowLeft': next = (index - 1 + enabled.length) % enabled.length; break;
      case 'Home': next = 0; break;
      case 'End': next = enabled.length - 1; break;
      default: return;
    }
    event.preventDefault();
    const item = enabled[next];
    if (item) { onChange(item.id); refs.current[item.id]?.focus(); }
  }

  return (
    <div className="min-w-0">
      <div role="tablist" aria-label={label} className="flex gap-1 overflow-x-auto border-b border-line px-1 pb-1 pt-1">
        {items.map(item => (
          <button key={item.id} ref={el => { refs.current[item.id] = el; }} type="button" role="tab"
            id={`${id}-tab-${item.id}`} aria-controls={`${id}-panel-${item.id}`}
            aria-selected={selected?.id === item.id} tabIndex={selected?.id === item.id ? 0 : -1}
            disabled={item.disabled} onKeyDown={event => navigate(event, item.id)}
            onClick={() => onChange(item.id)}
            className={`min-h-[44px] shrink-0 rounded-md px-3 py-2 text-sm font-semibold ${selected?.id === item.id ? 'bg-surface-raised text-action-text underline decoration-2 underline-offset-4' : 'text-ink-muted hover:bg-surface-raised'}`}>
            {item.label}
          </button>
        ))}
      </div>
      {items.map(item => (
        <div key={item.id} role="tabpanel" id={`${id}-panel-${item.id}`} aria-labelledby={`${id}-tab-${item.id}`}
          hidden={selected?.id !== item.id} tabIndex={0} className="py-4">
          {selected?.id === item.id && item.content}
        </div>
      ))}
    </div>
  );
}
