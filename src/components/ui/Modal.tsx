import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Button } from '../Button';

export function Modal({ open, title, onClose, children }: {
  open: boolean; title: string; onClose: () => void; children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !open) return;
    const previous = document.activeElement;
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, [open]);

  return (
    <dialog ref={ref} aria-labelledby={titleId}
      onCancel={event => { event.preventDefault(); onClose(); }}
      className="m-auto max-h-[85dvh] w-[calc(100%_-_2rem)] max-w-lg overflow-auto rounded-xl border border-line-strong bg-surface p-5 text-ink shadow-xl backdrop:bg-black/60 sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <h2 id={titleId} className="text-xl font-semibold">{title}</h2>
        <Button type="button" variant="secondary" size="sm" onClick={onClose} autoFocus>Close</Button>
      </div>
      <div className="mt-4">{children}</div>
    </dialog>
  );
}
