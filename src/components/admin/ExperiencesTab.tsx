import {useEffect,useState} from 'react';
import type {Experience} from '../../types';
import type {ExperienceDraft,ExperienceFilter,ExperienceSort,ExperienceUndo} from '../../types/adminExperiences';
import {filterExperiences,moveExperience} from '../../utils/adminExperiences';
import {useExperiences} from '../../hooks/useExperiences';
import {Button} from '../Button';
import {State} from '../ui/State';
import {Icon} from './ui/Icon';
import {ConfirmDialog} from './ui/ConfirmDialog';
import {ExperienceDrawer} from './experiences/ExperienceDrawer';
import {ExperienceTimeline} from './experiences/ExperienceTimeline';

export function ExperiencesTab({addRequested=false,onAddHandled}:{addRequested?:boolean;onAddHandled?:()=>void}){
 const data=useExperiences();
 const [query,setQuery]=useState(''),[filter,setFilter]=useState<ExperienceFilter>('all'),[sort,setSort]=useState<ExperienceSort>('manual');
 const [selected,setSelected]=useState(new Set<string>()),[drawer,setDrawer]=useState<Experience|null|undefined>(undefined),[confirm,setConfirm]=useState<string[]>([]);
 const [undo,setUndo]=useState<ExperienceUndo|null>(()=>{try{const x=JSON.parse(sessionStorage.getItem('admin:experiences-undo')??'null') as ExperienceUndo|null;return x&&Date.parse(x.expiresAt)>Date.now()?x:null;}catch{return null;}});
 const [message,setMessage]=useState<{text:string;error?:boolean}|null>(null);
 useEffect(()=>{if(addRequested){setDrawer(null);onAddHandled?.();}},[addRequested,onAddHandled]);
 useEffect(()=>{try{if(undo)sessionStorage.setItem('admin:experiences-undo',JSON.stringify(undo));else sessionStorage.removeItem('admin:experiences-undo');}catch{/* storage unavailable */}if(!undo)return;const timer=window.setTimeout(()=>setUndo(null),Math.max(0,Date.parse(undo.expiresAt)-Date.now()));return()=>window.clearTimeout(timer);},[undo]);
 const items=filterExperiences(data.experiences,query,filter,sort),ids=items.flatMap(x=>x._id?[x._id]:[]),chosen=ids.filter(id=>selected.has(id));
 const canReorder=!query.trim()&&filter==='all'&&sort==='manual'&&!data.loading&&!data.error;
 const select=(keys:string[],checked:boolean)=>setSelected(prev=>{const next=new Set(prev);keys.forEach(key=>checked?next.add(key):next.delete(key));return next;});
 const save=async(draft:Partial<ExperienceDraft>,key?:string)=>{const r=await data.save(draft,key);if('error' in r)return r.error;setDrawer(undefined);setMessage({text:'Experience saved. Publishing automatically.'});return null;};
 const move=async(key:string,delta:-1|1)=>{if(!canReorder)return;const next=moveExperience(items,key,delta);if(!next)return;const r=await data.reorder(next);setMessage('error' in r?{text:r.error,error:true}:{text:'Timeline order saved. Publishing automatically.'});};
 const remove=async()=>{const r=await data.remove(confirm);if('error' in r)setMessage({text:r.error,error:true});else{setUndo(r.data);select(confirm,false);setMessage({text:'Experience deleted.'});}setConfirm([]);};
 const restore=async()=>{if(!undo)return;const r=await data.restore(undo.token);if('error' in r)setMessage({text:r.error,error:true});else{setUndo(null);setMessage({text:'Experience restored. Publishing automatically.'});}};
 const inputClass='min-h-11 min-w-0 rounded-lg border border-line-strong bg-surface px-3 text-sm';
 return <section className="space-y-5">
  <header className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-3xl font-semibold tracking-tight">Experience <span className="align-middle font-mono text-sm text-ink-muted">{data.loading?'':data.experiences.length}</span></h1><p className="text-sm text-ink-muted">Manage your career timeline and current roles.</p></div><Button onClick={()=>setDrawer(null)} disabled={data.busy||data.loading||!!data.error}><Icon name="plus" className="mr-1 h-4 w-4"/>Add experience</Button></header>
  <div className="grid gap-3 rounded-xl border border-line bg-surface p-3 sm:grid-cols-[minmax(0,1fr)_minmax(120px,160px)_minmax(140px,180px)]">
   <input aria-label="Search experience" placeholder="Search company, role, technology..." className={inputClass} value={query} onChange={e=>setQuery(e.target.value)}/>
   <select aria-label="Filter role status" className={inputClass} value={filter} onChange={e=>setFilter(e.target.value as ExperienceFilter)}><option value="all">All roles</option><option value="current">Current roles</option><option value="past">Past roles</option></select>
   <select aria-label="Sort experience" className={inputClass} value={sort} onChange={e=>setSort(e.target.value as ExperienceSort)}><option value="manual">Display order</option><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="company">Company A–Z</option></select>
  </div>
  {(message||undo)&&<div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-surface p-3"><p role={message?.error?'alert':'status'} className={message?.error?'text-status-danger':'text-sm'}>{message?.text??'Recently deleted experience'}</p>{undo&&<Button variant="secondary" disabled={data.busy} onClick={()=>void restore()}>Undo delete ({undo.count})</Button>}{message&&<Button variant="secondary" onClick={()=>setMessage(null)}>Dismiss</Button>}</div>}
  <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm text-ink-muted">{items.length} shown{canReorder&&items.length>1?' · Use arrows to change public display order.':''}</p>{ids.length>0&&<div className="flex flex-wrap gap-2"><Button size="sm" variant="secondary" disabled={data.busy} onClick={()=>select(ids,chosen.length!==ids.length)}>{chosen.length===ids.length?'Clear selection':'Select shown'}</Button>{chosen.length>0&&<Button size="sm" variant="danger" disabled={data.busy} onClick={()=>setConfirm(chosen)}>Delete selected ({chosen.length})</Button>}</div>}</div>
  {data.loading&&!data.experiences.length?<State kind="loading" title="Loading experience"/>:data.error?<State kind="error" title="Experience unavailable" description={data.error} onRetry={()=>void data.refresh()}/>:!items.length?<State kind="empty" title={data.experiences.length?'No experience matches':'No experience yet'}/>:<ExperienceTimeline items={items} selected={selected} busy={data.busy} canReorder={canReorder} onSelect={id=>select([id],!selected.has(id))} onEdit={setDrawer} onDelete={setConfirm} onMove={(id,delta)=>void move(id,delta)}/>}
  {drawer!==undefined&&<ExperienceDrawer key={drawer?._id??'new'} experience={drawer} busy={data.busy} onClose={()=>setDrawer(undefined)} onSave={save}/>}
  <ConfirmDialog open={!!confirm.length} title="Delete experience?" description={`Remove ${confirm.length} experience record(s). Undo is available for 10 minutes.`} confirmLabel="Delete" busy={data.busy} onCancel={()=>setConfirm([])} onConfirm={()=>void remove()}/>
 </section>;
}
