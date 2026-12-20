import {useState} from 'react';
import type {RevisionDetail,RevisionRecord} from '../../../types/adminRevisions';
import type {Publication} from '../../../hooks/usePublication';
import {actionLabel,collectionLabel,canRestore,revisionCounts,revisionTime} from '../../../utils/adminRevisions';
import {Drawer} from '../ui/Drawer';
import {ConfirmDialog} from '../ui/ConfirmDialog';
import {Button} from '../../Button';
import {State} from '../../ui/State';
import {Tag} from '../../ui/Tag';

function RecordView({record}:{record:RevisionRecord}){
 const render=(value:Record<string,unknown>|null)=>value?<pre className="max-h-56 overflow-auto whitespace-pre-wrap break-all rounded-md bg-canvas p-2 text-xs">{JSON.stringify(value,null,2)}</pre>:<p className="text-xs text-ink-muted">Record does not exist.</p>;
 return <details className="rounded-lg border border-line p-3">
  <summary className="cursor-pointer break-words text-sm font-medium"><span className="block text-xs text-ink-muted">{collectionLabel[record.collection]}</span>{record.title}<span className="mt-1 block"><Tag tone={record.status==='remove'?'danger':record.status==='unchanged'?'neutral':'info'}>{actionLabel[record.status]}</Tag></span></summary>
  {record.fields.length>0&&<p className="mt-2 break-words text-xs text-ink-muted">Changed fields: {record.fields.join(', ')}</p>}
  <div className="mt-3 space-y-2"><h4 className="text-xs font-semibold">Historical values</h4>{render(record.historical)}{record.status!=='unchanged'&&<><h4 className="text-xs font-semibold">Current values</h4>{render(record.current)}</>}</div>
 </details>;
}
export function RevisionDrawer({target,detail,loading,error,busy,publication,onClose,onReload,onRestore}:{target:number|null;detail:RevisionDetail|null;loading:boolean;error:string|null;busy:boolean;publication:Publication;onClose:()=>void;onReload:()=>void;onRestore:()=>Promise<boolean>}){
 const [changesOnly,setChangesOnly]=useState(false),[confirm,setConfirm]=useState(false);
 const allowed=detail&&canRestore(detail,publication.status)&&!publication.error&&!busy;
 const counts=detail?revisionCounts(detail.records):null;
 return <>
  <Drawer open={target!==null} title={'Revision #'+(target??'')} onClose={onClose} fixedFooter>
   <div className="min-h-0 flex-1 space-y-3 overflow-y-auto">
    {loading?<State kind="loading" title="Loading revision"/>:!detail?<State kind="error" title="Revision unavailable" description={error??'No revision returned'} onRetry={onReload}/>:<>
     <p className="text-sm text-ink-muted">Published {revisionTime(detail.published_at)} · compared with saved revision #{detail.current_revision}.</p>
     <div className="grid grid-cols-3 gap-2">{([{name:'Restore',value:counts?.restore},{name:'Update',value:counts?.update},{name:'Remove',value:counts?.remove}]).map(x=><div key={x.name} className="rounded-lg border border-line p-2"><p className="font-mono text-xl">{x.value}</p><p className="text-xs text-ink-muted">{x.name}</p></div>)}</div>
     <p className="text-xs text-ink-muted">Only portfolio content is included. Learning, comments, inbox and account are excluded.</p>
     <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={changesOnly} onChange={e=>setChangesOnly(e.target.checked)} className="h-5 w-5 accent-action"/>Show changes only</label>
     {detail.records.filter(r=>!changesOnly||r.status!=='unchanged').map(record=><RecordView key={record.collection+':'+record.id} record={record}/>)}
     {detail.records.filter(r=>!changesOnly||r.status!=='unchanged').length===0&&<State kind="empty" title="No records to display"/>}
     {error&&<p role="alert" className="break-words text-sm text-status-danger">{error}</p>}
    </>}
   </div>
   <div className="mt-3 shrink-0 space-y-2 border-t border-line pt-3">
    {detail&&!allowed&&<p className="text-xs text-ink-muted">{detail.revision===detail.current_revision?'This is the current revision.':!detail.records.some(r=>r.status!=='unchanged')?'No portfolio content differences.':'Publish any pending changes and refresh the comparison before restoring.'}</p>}
    <div className="flex flex-wrap justify-end gap-2"><Button variant="secondary" disabled={busy||loading} onClick={onReload}>Refresh comparison</Button><Button variant="danger" disabled={!allowed} onClick={()=>setConfirm(true)}>Restore revision</Button></div>
   </div>
  </Drawer>
  <ConfirmDialog open={confirm&&target!==null} title={'Restore revision #'+target+'?'} description="Portfolio skills, projects, project types, experience and settings will be restored to this checkpoint. Changes since then will be replaced. This creates a new revision and publishes automatically. Your current published checkpoint remains available for recovery. Learning and private records are not changed." confirmLabel="Restore and save" busy={busy} onCancel={()=>setConfirm(false)} onConfirm={()=>{setConfirm(false);void onRestore();}}/>
 </>;
}
