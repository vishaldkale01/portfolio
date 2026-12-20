import {useEffect,useState} from 'react';
import {useProjects} from '../../hooks/useProjects';
import type {Project} from '../../types';
import type {ProjectUndo} from '../../types/adminProjects';
import {filterAdminProjects,projectStatus} from '../../utils/adminProjects';
import {Button} from '../Button';
import {State} from '../ui/State';
import {Icon} from './ui/Icon';
import {ConfirmDialog} from './ui/ConfirmDialog';
import {ProjectDrawer} from './projects/ProjectDrawer';
import {ProjectsTable} from './projects/ProjectsTable';

export function ProjectsTab({addRequested=false,onAddHandled}:{addRequested?:boolean;onAddHandled?:()=>void}){
  const data=useProjects();
  const [query,setQuery]=useState(''),[type,setType]=useState(''),[status,setStatus]=useState(''),[sort,setSort]=useState('recent');
  const [selected,setSelected]=useState(new Set<string>()),[drawer,setDrawer]=useState<Project|null|undefined>(undefined),[confirm,setConfirm]=useState<string[]>([]);
  const [undo,setUndo]=useState<ProjectUndo|null>(()=>{try{const x=JSON.parse(sessionStorage.getItem('admin:projects-undo')??'null') as ProjectUndo|null;return x&&Date.parse(x.expiresAt)>Date.now()?x:null;}catch{return null;}});
  const [message,setMessage]=useState<{text:string;error?:boolean}|null>(null);
  useEffect(()=>{if(addRequested){setDrawer(null);onAddHandled?.();}},[addRequested,onAddHandled]);
  useEffect(()=>{try{if(undo)sessionStorage.setItem('admin:projects-undo',JSON.stringify(undo));else sessionStorage.removeItem('admin:projects-undo');}catch{/* storage unavailable */}if(!undo)return;const timer=window.setTimeout(()=>setUndo(null),Math.max(0,Date.parse(undo.expiresAt)-Date.now()));return()=>window.clearTimeout(timer);},[undo]);
  const visible=filterAdminProjects(data.projects,query,type,status,sort),ids=visible.flatMap(p=>p._id?[p._id]:[]),chosen=ids.filter(id=>selected.has(id));
  const select=(keys:string[],checked:boolean)=>setSelected(prev=>{const next=new Set(prev);keys.forEach(k=>checked?next.add(k):next.delete(k));return next;});
  const save=async(draft:object,id?:string)=>{const r=await data.save(draft,id);if('error' in r)return r.error;setDrawer(undefined);setMessage({text:'Project saved. Publishing automatically.'});return null;};
  const feature=async(p:Project)=>{if(!p._id)return;const r=await data.save({featured:!p.featured},p._id);setMessage('error' in r?{text:r.error,error:true}:{text:'Featured status saved. Publishing automatically.'});};
  const remove=async()=>{const r=await data.remove(confirm);if('error' in r)setMessage({text:r.error,error:true});else{setUndo(r.data);select(confirm,false);setMessage({text:'Projects deleted.'});}setConfirm([]);};
  const restore=async()=>{if(!undo)return;const r=await data.restore(undo.token);if('error' in r)setMessage({text:r.error,error:true});else{setUndo(null);setMessage({text:'Projects restored. Publishing automatically.'});}};
  const selectClass='min-h-11 min-w-0 rounded-lg border border-line-strong bg-surface px-3 text-sm';
  return <section className="space-y-5">
    <header className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-3xl font-semibold tracking-tight">Projects <span className="align-middle font-mono text-sm text-ink-muted">{data.loading?'':data.projects.length}</span></h1><p className="text-sm text-ink-muted">Manage projects and editorial case studies.</p></div><Button onClick={()=>setDrawer(null)} disabled={data.busy||data.loading||!!data.error}><Icon name="plus" className="mr-1 h-4 w-4"/>Add project</Button></header>
    <div className="grid gap-3 rounded-xl border border-line bg-surface p-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_repeat(3,minmax(0,160px))]">
      <input aria-label="Search projects" placeholder="Search projects..." className={selectClass} value={query} onChange={e=>setQuery(e.target.value)}/>
      <select aria-label="Filter project type" value={type} onChange={e=>setType(e.target.value)} className={selectClass}><option value="">All types</option>{[...new Set([...data.types.map(t=>t.key),...data.projects.flatMap(p=>p.projectTypes)])].map(t=><option key={t} value={t}>{data.types.find(x=>x.key===t)?.label??t}</option>)}</select>
      <select aria-label="Filter project status" value={status} onChange={e=>setStatus(e.target.value)} className={selectClass}><option value="">All statuses</option>{[...new Set(data.projects.map(projectStatus))].sort().map(s=><option key={s}>{s}</option>)}</select>
      <select aria-label="Sort projects" value={sort} onChange={e=>setSort(e.target.value)} className={selectClass}><option value="recent">Newest first</option><option value="name">Name A–Z</option><option value="featured">Featured first</option></select>
    </div>
    {(message||undo)&&<div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-surface p-3"><p role={message?.error?'alert':'status'} className={message?.error?'text-status-danger':'text-sm'}>{message?.text??'Recently deleted projects'}</p>{undo&&<Button variant="secondary" disabled={data.busy} onClick={()=>void restore()}>Undo delete ({undo.count})</Button>}{message&&<Button variant="secondary" onClick={()=>setMessage(null)}>Dismiss</Button>}</div>}
    <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm text-ink-muted">{visible.length} shown</p>{ids.length>0&&<div className="flex flex-wrap gap-2"><Button size="sm" variant="secondary" disabled={data.busy} onClick={()=>select(ids,chosen.length!==ids.length)}>{chosen.length===ids.length?'Clear selection':'Select shown'}</Button>{chosen.length>0&&<Button size="sm" variant="danger" disabled={data.busy} onClick={()=>setConfirm(chosen)}>Delete selected ({chosen.length})</Button>}</div>}</div>
    {data.loading&&!data.projects.length?<State kind="loading" title="Loading projects"/>:data.error?<State kind="error" title="Projects unavailable" description={data.error} onRetry={()=>void data.refresh()}/>:!visible.length?<State kind="empty" title={data.projects.length?'No projects match':'No projects yet'}/>:<ProjectsTable projects={visible} types={data.types} selected={selected} busy={data.busy} onSelect={id=>select([id],!selected.has(id))} onEdit={setDrawer} onFeature={p=>void feature(p)} onDelete={setConfirm}/>}
    {drawer!==undefined&&<ProjectDrawer key={drawer?._id??'new'} project={drawer} types={data.types} busy={data.busy} onClose={()=>setDrawer(undefined)} onSave={save}/>}
    <ConfirmDialog open={!!confirm.length} title="Delete projects?" description={`Remove ${confirm.length} project(s). Undo is available for 10 minutes.`} confirmLabel="Delete" busy={data.busy} onCancel={()=>setConfirm([])} onConfirm={()=>void remove()}/>
  </section>;
}
