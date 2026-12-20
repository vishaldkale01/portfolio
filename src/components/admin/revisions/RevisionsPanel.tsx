import type {Publication} from '../../../hooks/usePublication';
import {useAdminRevisions} from '../../../hooks/useAdminRevisions';
import {revisionTime} from '../../../utils/adminRevisions';
import {Button} from '../../Button';
import {State} from '../../ui/State';
import {Toast} from '../../ui/Toast';
import {Tag} from '../../ui/Tag';
import {DataTable} from '../ui/DataTable';
import {Icon} from '../ui/Icon';
import {RevisionDrawer} from './RevisionDrawer';

export function RevisionsPanel({publication}:{publication:Publication}){
 const history=useAdminRevisions(publication.status?.published_revision);
 const {status,published,saved,error,submitting}=publication,pending=status?Math.max(0,saved-status.published_revision):0;
 return <section className="space-y-5">
  <header className="flex flex-wrap items-center justify-between gap-3">
   <div><h1 className="text-3xl font-semibold tracking-tight">Publishing & revisions</h1><p className="mt-1 text-sm text-ink-muted">Track published checkpoints and restore portfolio content safely.</p></div>
   <Button onClick={()=>void publication.publish()} isLoading={submitting} disabled={!status||published}><Icon name="publish" className="mr-2 h-4 w-4"/>Publish now</Button>
  </header>
  <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
   <div className="rounded-xl border border-line bg-surface p-4"><p className="text-xs text-ink-muted">Saved revision</p><p className="mt-2 font-mono text-2xl">{status?'#'+saved:'—'}</p></div>
   <div className="rounded-xl border border-line bg-surface p-4"><p className="text-xs text-ink-muted">Published revision</p><p className="mt-2 font-mono text-2xl text-action-text">{status?'#'+status.published_revision:'—'}</p><p className="text-xs text-ink-muted">{revisionTime(status?.published_at)}</p></div>
   <div className="col-span-2 rounded-xl border border-line bg-surface p-4 lg:col-span-1"><p className="text-xs text-ink-muted">Pending saved changes</p><p className="mt-2 font-mono text-2xl">{status?pending:'—'}</p><p className="text-xs text-ink-muted">{published?'In sync':'Waiting for publication'}</p></div>
  </div>
  {(error||status?.last_error)&&<Toast message={error??status?.last_error??''} tone="warning"/>}
  {history.notice&&<Toast message={history.notice} tone="success" onDismiss={history.dismiss}/>}
  <section className="overflow-hidden rounded-xl border border-line bg-surface">
   <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4"><div><h2 className="font-semibold">Revision history</h2><p className="text-xs text-ink-muted">Only published checkpoints since history was enabled are available.</p></div><Button variant="secondary" onClick={()=>{void history.load();void publication.refresh();}}>Refresh</Button></header>
   {history.loading&&!history.page?<State kind="loading" title="Loading revisions"/>:history.error?<State kind="error" title="History unavailable" description={history.error} onRetry={()=>void history.load()}/>:!history.page?.items.length?<State kind="empty" title="No published checkpoints" description="Save portfolio content to create the first checkpoint."/>:
    <DataTable label="Publication revision history" headers={['Revision','Published','Records','Actions']} columns="grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_minmax(70px,.5fr)_120px]">
     {history.page.items.map(row=><div key={row.revision} role="row" className="grid gap-2 px-4 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_minmax(70px,.5fr)_120px] sm:items-center sm:gap-3">
      <div role="cell" className="space-y-1"><p className="font-mono font-semibold">#{row.revision}</p>{row.revision===status?.published_revision&&<Tag tone="success">Live</Tag>}{row.source_revision!==null&&<p className="text-xs text-ink-muted">Restored #{row.source_revision}</p>}</div>
      <p role="cell" className="text-sm text-ink-muted">{revisionTime(row.published_at)}</p><p role="cell" className="text-sm">{row.record_count} records</p>
      <div role="cell"><Button variant="secondary" onClick={()=>void history.open(row.revision)}>View revision</Button></div>
     </div>)}
    </DataTable>}
   {history.page?.nextBefore!==null&&history.page?.nextBefore!==undefined&&<div className="border-t border-line p-3"><Button variant="secondary" isLoading={history.loading} onClick={()=>void history.load(history.page!.nextBefore!)}>Load earlier revisions</Button></div>}
  </section>
  <section className="rounded-xl border border-line bg-surface"><header className="border-b border-line p-4"><h2 className="font-semibold">Recent restore activity</h2><p className="text-xs text-ink-muted">Latest 20 restore operations, including revisions that were superseded before publication.</p></header>
   {!history.page?.restores.length?<p className="p-4 text-sm text-ink-muted">No restore operations recorded.</p>:history.page.restores.map(row=><div key={row.revision} className="flex flex-wrap items-center justify-between gap-2 border-b border-line p-4 last:border-0"><p className="text-sm">Restored #{row.source_revision} → saved #{row.revision}<span className="block text-xs text-ink-muted">Previous revision #{row.previous_revision}</span></p><time className="text-xs text-ink-muted">{revisionTime(row.restored_at)}</time></div>)}
  </section>
  <RevisionDrawer target={history.target} detail={history.detail} loading={history.detailLoading} error={history.detailError} busy={history.busy} publication={publication} onClose={history.close} onReload={()=>{if(history.target!==null)void history.open(history.target);void publication.refresh();}} onRestore={history.restore}/>
 </section>;
}
