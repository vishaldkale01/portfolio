import {useState} from 'react';
import {useProjectTypes} from '../../hooks/useProjectTypes';
import type {ProjectTaxonomy} from '../../types/adminProjects';
import {Button} from '../Button';
import {State} from '../ui/State';
import {ConfirmDialog} from './ui/ConfirmDialog';
import {DataTable} from './ui/DataTable';
import {ProjectTypeDrawer} from './projects/ProjectTypeDrawer';
import {Icon} from './ui/Icon';

const columns='grid-cols-[minmax(0,1fr)_minmax(0,1fr)_100px_160px]';
export function ProjectTypesTab(){
  const data=useProjectTypes();
  const [query,setQuery]=useState(''),[filter,setFilter]=useState('all'),[sort,setSort]=useState('name'),[drawer,setDrawer]=useState<ProjectTaxonomy|null|undefined>(undefined),[confirm,setConfirm]=useState<ProjectTaxonomy|null>(null),[message,setMessage]=useState<{text:string;error?:boolean}|null>(null);
  const shown=data.types.filter(t=>`${t.label} ${t.key}`.toLowerCase().includes(query.trim().toLowerCase())&&(filter==='all'||(filter==='used'?t.usageCount>0:t.usageCount===0))).sort((a,b)=>sort==='usage'?b.usageCount-a.usageCount:a.label.localeCompare(b.label));
  const save=async(draft:{key:string;label:string},id?:string)=>{const r=await data.saveType(draft,id);if('error' in r)return r.error;setDrawer(undefined);setMessage({text:'Project type saved. Publishing automatically.'});return null;};
  const remove=async()=>{if(!confirm)return;const r=await data.removeType(confirm._id);setMessage('error' in r?{text:r.error,error:true}:{text:'Project type deleted.'});setConfirm(null);};
  const input='min-h-11 min-w-0 rounded-lg border border-line-strong bg-surface px-3 text-sm';
  return <section className="space-y-5">
    <header className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-3xl font-semibold tracking-tight">Project types <span className="align-middle font-mono text-sm text-ink-muted">{data.loading?'':data.types.length}</span></h1><p className="text-sm text-ink-muted">Persistent project categories and display labels.</p></div><Button onClick={()=>setDrawer(null)} disabled={data.busy||data.loading||!!data.error}><Icon name="plus" className="mr-1 h-4 w-4"/>Add type</Button></header>
    <div className="grid gap-3 rounded-xl border border-line bg-surface p-3 sm:grid-cols-[minmax(0,1fr)_150px_150px]"><input aria-label="Search project types" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search types..." className={input}/><select aria-label="Filter usage" value={filter} onChange={e=>setFilter(e.target.value)} className={input}><option value="all">All types</option><option value="used">In use</option><option value="unused">Unused</option></select><select aria-label="Sort types" value={sort} onChange={e=>setSort(e.target.value)} className={input}><option value="name">Name A–Z</option><option value="usage">Most used</option></select></div>
    {message&&<p role={message.error?'alert':'status'} className={`rounded-lg border border-line bg-surface p-3 text-sm ${message.error?'text-status-danger':''}`}>{message.text}</p>}
    {data.loading&&!data.types.length?<State kind="loading" title="Loading project types"/>:data.error?<State kind="error" title="Project types unavailable" description={data.error} onRetry={()=>void data.refresh()}/>:!shown.length?<State kind="empty" title="No matching project types"/>:<div className="overflow-hidden rounded-xl border border-line bg-surface"><DataTable label="Project types" headers={['Label','Key','Projects','Actions']} columns={columns}>{shown.map(t=><div role="row" key={t._id} className="grid gap-3 px-4 py-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_100px_160px] sm:items-center"><div role="cell" className="break-words font-semibold">{t.label}</div><div role="cell" className="break-all font-mono text-sm text-ink-muted">{t.key}</div><div role="cell" className="text-sm">{t.usageCount} project(s)</div><div role="cell" className="flex flex-wrap gap-2"><Button variant="secondary" size="sm" disabled={data.busy} onClick={()=>setDrawer(t)}>Edit</Button><Button variant="danger" size="sm" disabled={data.busy||!!t.usageCount} onClick={()=>setConfirm(t)}>Delete</Button></div></div>)}</DataTable></div>}
    {drawer!==undefined&&<ProjectTypeDrawer type={drawer} busy={data.busy} onClose={()=>setDrawer(undefined)} onSave={save}/>}
    <ConfirmDialog open={!!confirm} title="Delete project type?" description={`Remove the unused type ${confirm?.label??''}. Existing projects will not be changed.`} confirmLabel="Delete" busy={data.busy} onCancel={()=>setConfirm(null)} onConfirm={()=>void remove()}/>
  </section>;
}
