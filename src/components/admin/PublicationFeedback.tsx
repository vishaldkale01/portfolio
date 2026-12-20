import { useEffect, useState } from 'react';
import { api } from '../../utils/api';
import type { PublicationStatus } from '../../types/publicSnapshot';
import { snapshotEnabled, refreshSnapshot } from '../../utils/publicSnapshot';

export function PublicationFeedback() {
  const [savedRevision, setSavedRevision] = useState(0);
  const [status, setStatus] = useState<PublicationStatus | null>(null);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    if (!snapshotEnabled || !localStorage.getItem('adminToken')) return;
    let active = true;
    let wanted = 0;
    let timer: number | undefined;
    let request = 0;
    const update = async () => {
      const generation = ++request;
      const r = await api.get<PublicationStatus>('/publication');
      if (!active || generation !== request) return;
      if ('data' in r) {
        setStatus(r.data);
        wanted = Math.max(wanted, r.data.revision);
        setSavedRevision(wanted);
        setUnavailable(false);
        if (r.data.published_revision >= wanted) void refreshSnapshot();
        else if (!r.data.last_error) timer = window.setTimeout(() => void update(), 3000);
      } else setUnavailable(true);
    };
    const onSave = (event: Event) => {
      wanted = Math.max(wanted, (event as CustomEvent<number>).detail);
      setSavedRevision(wanted);
      setUnavailable(false);
      window.clearTimeout(timer);
      void update();
    };
    window.addEventListener('portfolio:saved', onSave);
    void update();
    return () => { active = false; window.clearTimeout(timer); window.removeEventListener('portfolio:saved', onSave); };
  }, []);
  if (!snapshotEnabled || !savedRevision) return null;
  const published = !!status && status.published_revision >= savedRevision;
  return <div role="status" aria-live="polite" className="flex flex-wrap items-center gap-2 px-4 py-3 sm:px-6 text-sm border-b border-line bg-surface">
    <span className="rounded-full border border-status-success px-2 py-0.5 font-semibold text-status-success">Saved</span>
    <span aria-hidden="true">·</span>
    <span className={published ? "font-semibold text-status-success" : "text-ink-muted"}>{published ? 'Published' : status?.last_error ? 'Publishing delayed. Retrying on next save.' : unavailable ? 'Publication status unavailable' : 'Publishing…'}</span>
    <span className="text-xs text-ink-muted font-mono">Revision {savedRevision}</span>
  </div>;
}
