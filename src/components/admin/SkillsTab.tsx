import {useEffect,useMemo,useState} from 'react';
import {useSkills} from '../../hooks/useSkills';
import type {AdminSkill,SkillDraft,SkillSort,SkillUndo} from '../../types/adminSkills';
import {skillGroups} from '../../utils/adminSkills';
import {Button} from '../Button';
import {State} from '../ui/State';
import {Icon} from './ui/Icon';
import {ConfirmDialog} from './ui/ConfirmDialog';
import {SkillDrawer} from './skills/SkillDrawer';
import {SkillsTable} from './skills/SkillsTable';

export function SkillsTab({addRequested=false,onAddHandled}:{addRequested?:boolean;onAddHandled?:()=>void}){
  const data=useSkills();
  const [query,setQuery]=useState(''),[category,setCategory]=useState(''),[sort,setSort]=useState<SkillSort>('manual');
  const [selected,setSelected]=useState(new Set<string>());
  const [drawer,setDrawer]=useState<AdminSkill|null|undefined>(undefined);
  const [confirm,setConfirm]=useState<string[]>([]);
  const [undo,setUndo]=useState<SkillUndo|null>(()=>{try{const value=JSON.parse(sessionStorage.getItem('admin:skills-undo')??'null') as SkillUndo|null;return value&&Date.parse(value.expiresAt)>Date.now()?value:null;}catch{return null;}});
  useEffect(()=>{try{if(undo)sessionStorage.setItem('admin:skills-undo',JSON.stringify(undo));else sessionStorage.removeItem('admin:skills-undo');}catch{/* storage may be disabled */}},[undo]);
  const [message,setMessage]=useState<{text:string;error?:boolean}|null>(null);
  useEffect(()=>{if(addRequested){setDrawer(null);onAddHandled?.();}},[addRequested,onAddHandled]);
  useEffect(()=>{if(!undo)return;const timer=window.setTimeout(()=>setUndo(null),Math.max(0,Date.parse(undo.expiresAt)-Date.now()));return()=>window.clearTimeout(timer);},[undo]);
  const categories=useMemo(()=>[...new Set(data.skills.map(s=>s.category))].sort((a,b)=>a.localeCompare(b)),[data.skills]);
  const groups=useMemo(()=>skillGroups(data.skills,query,category,sort),[data.skills,query,category,sort]);
  const visible=groups.flatMap(([,skills])=>skills);
  const selectedVisible=visible.filter(x=>selected.has(x._id)).map(x=>x._id);
  const canReorder=sort==='manual'&&!query.trim()&&!data.error&&!data.loading;
  const select=(ids:string[],checked:boolean)=>setSelected(prev=>{const next=new Set(prev);ids.forEach(id=>checked?next.add(id):next.delete(id));return next;});
  const save=async(draft:SkillDraft,id?:string)=>{const result=await data.save(draft,id);if('error' in result)return result.error;setDrawer(undefined);setMessage({text:'Skill saved. Publishing automatically.'});return null;};
  const remove=async()=>{const result=await data.remove(confirm);if('error' in result){setConfirm([]);setMessage({text:result.error,error:true});return;}setUndo(result.data);setMessage({text:result.data.count+' skill(s) deleted.'});select(confirm,false);setConfirm([]);};
  const restore=async()=>{if(!undo)return;const result=await data.restore(undo.token);if('error' in result){setMessage({text:result.error,error:true});return;}setUndo(null);setMessage({text:'Skills restored. Publishing automatically.'});};
  const quickEdit=async(skill:AdminSkill,proficiency:number)=>{const result=await data.save({name:skill.name,category:skill.category,proficiency},skill._id);setMessage('error' in result?{text:result.error,error:true}:{text:'Proficiency saved. Publishing automatically.'});};
  const reorder=async(group:string,ids:string[])=>{const result=await data.reorder(group,ids);setMessage('error' in result?{text:result.error,error:true}:{text:'Order saved. Publishing automatically.'});};
  return <section className="space-y-5">
    <header className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-3xl font-semibold tracking-tight">Skills <span className="ml-1 align-middle font-mono text-sm text-ink-muted">{data.loading?'':data.skills.length}</span></h1><p className="mt-1 text-sm text-ink-muted">Manage technical competencies and their public display order.</p></div><Button type="button" onClick={()=>setDrawer(null)} disabled={data.busy}><Icon name="plus" className="mr-1 h-4 w-4"/>Add skill</Button></header>
    <div className="grid gap-3 rounded-xl border border-line bg-surface p-3 sm:grid-cols-[minmax(0,1fr)_minmax(120px,180px)_minmax(120px,180px)]">
      <label className="flex min-w-0 items-center gap-2 rounded-lg border border-line-strong px-3"><Icon name="search" className="h-4 w-4 text-ink-muted"/><input aria-label="Search skills" placeholder="Search skills..." value={query} onChange={e=>setQuery(e.target.value)} className="min-h-11 w-full min-w-0 bg-transparent text-sm"/></label>
      <select aria-label="Filter category" value={category} onChange={e=>setCategory(e.target.value)} className="min-h-11 min-w-0 rounded-lg border border-line-strong bg-surface px-3 text-sm"><option value="">All categories</option>{categories.map(x=><option key={x}>{x}</option>)}</select>
      <select aria-label="Sort skills" value={sort} onChange={e=>setSort(e.target.value as SkillSort)} className="min-h-11 min-w-0 rounded-lg border border-line-strong bg-surface px-3 text-sm"><option value="manual">Display order</option><option value="name">Name A–Z</option><option value="proficiency">Proficiency high–low</option></select>
    </div>
    {message&&<div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line-strong bg-surface p-3"><p role={message.error?'alert':'status'} className={message.error?'text-sm text-status-danger':'text-sm'}>{message.text}</p><div className="flex gap-2">{undo&&<Button type="button" variant="secondary" disabled={data.busy} onClick={()=>void restore()}>Undo delete ({undo.count})</Button>}<Button type="button" variant="secondary" onClick={()=>setMessage(null)}>Dismiss</Button></div></div>}
    {!message&&undo&&<Button type="button" variant="secondary" disabled={data.busy} onClick={()=>void restore()}>Undo last deletion ({undo.count})</Button>}
    <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm text-ink-muted">{visible.length} shown{canReorder?' · Drag or use move arrows to order within a category.':''}</p>{visible.length>0&&<div className="flex flex-wrap items-center gap-2"><Button type="button" variant="secondary" size="sm" disabled={data.busy} onClick={()=>select(visible.map(s=>s._id),selectedVisible.length!==visible.length)}>{selectedVisible.length===visible.length?'Clear selection':'Select shown'}</Button>{selectedVisible.length>0&&<Button type="button" variant="danger" size="sm" disabled={data.busy} onClick={()=>setConfirm(selectedVisible)}>Delete selected ({selectedVisible.length})</Button>}</div>}</div>
    {data.loading&&!data.skills.length?<State kind="loading" title="Loading skills"/>:data.error?<State kind="error" title="Skills unavailable" description={data.error} onRetry={()=>void data.refresh()}/>:!visible.length?<State kind="empty" title={data.skills.length?'No skills match':'No skills yet'} description={data.skills.length?'Try changing the search or filters.':'Add your first technical skill.'}/>:<SkillsTable groups={groups} selected={selected} busy={data.busy} canReorder={canReorder} onSelect={id=>select([id],!selected.has(id))} onSelectGroup={select} onEdit={setDrawer} onQuickEdit={quickEdit} onDelete={setConfirm} onReorder={(group,ids)=>void reorder(group,ids)}/>}
    {drawer!==undefined&&<SkillDrawer key={drawer?._id??'new'} skill={drawer} categories={categories} busy={data.busy} onClose={()=>setDrawer(undefined)} onSave={save}/>}
    <ConfirmDialog open={!!confirm.length} title="Delete skills?" description={`Remove ${confirm.length} selected skill(s) from the portfolio. You can undo this deletion for 10 minutes.`} confirmLabel="Delete" busy={data.busy} onCancel={()=>setConfirm([])} onConfirm={()=>void remove()}/>
  </section>;
}
