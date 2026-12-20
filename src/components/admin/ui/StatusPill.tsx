import type {Publication} from '../../../hooks/usePublication';

export function StatusPill({publication}:{publication:Publication}) {
  const {status,saved,published,error}=publication;
  const state=error?'Status unavailable':published?'Published':status?.last_error?'Publishing delayed':status?'Publishing…':'Checking publication…';
  return <div role="status" aria-live="polite" className="flex min-w-0 flex-wrap items-center gap-1.5 rounded-lg border border-line bg-surface-raised px-2.5 py-2 font-mono text-[11px] text-ink-muted">
    <span aria-hidden="true" className={`h-2 w-2 rounded-full ${published&&!error?'bg-status-success':'bg-status-warning'}`}/>
    {status&&<><span className="text-status-success">Saved</span><span>·</span></>}
    <span className={published&&!error?'text-status-success':''}>{state}</span>
    {status&&<><span>·</span><span>Revision {saved}</span></>}
  </div>;
}
