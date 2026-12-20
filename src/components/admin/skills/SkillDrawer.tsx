import {useEffect,useState} from 'react';
import type {AdminSkill,SkillDraft} from '../../../types/adminSkills';
import {newSkillDraft,validateSkill} from '../../../utils/adminSkills';
import {Drawer} from '../ui/Drawer';
import {Field} from '../../ui/Field';
import {Button} from '../../Button';

export function SkillDrawer({skill,categories,busy,onClose,onSave}:{skill:AdminSkill|null;categories:string[];busy:boolean;onClose:()=>void;onSave:(draft:SkillDraft,id?:string)=>Promise<string|null>}){
  const [draft,setDraft]=useState<SkillDraft>(()=>skill?{name:skill.name,category:skill.category,proficiency:skill.proficiency}:newSkillDraft());
  const [categoryMode,setCategoryMode]=useState(false);
  const [error,setError]=useState<string|null>(null);
  const initial=skill?{name:skill.name,category:skill.category,proficiency:skill.proficiency}:newSkillDraft();
  const dirty=JSON.stringify(initial)!==JSON.stringify(draft);
  const [discard,setDiscard]=useState(false);
  useEffect(()=>{
    if(!dirty)return;
    const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue='';};
    window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);
  },[dirty]);
  const close=()=>{if(busy)return;if(dirty)setDiscard(true);else onClose();};
  const submit=async(e:React.FormEvent)=>{
    e.preventDefault();const normalized={...draft,name:draft.name.trim(),category:draft.category.trim()};
    const invalid=validateSkill(normalized);
    if(invalid){setError(invalid);return;}
    setError(null);const result=await onSave(normalized,skill?._id);if(result)setError(result);
  };
  return <Drawer open title={skill?'Edit skill':'Add skill'} onClose={close}>
    <form onSubmit={submit} className="flex min-h-full flex-col gap-5">
      <p className="text-sm text-ink-muted">Changes are saved to the database and automatically published.</p>
      <Field label="Skill name" required>{a=><input {...a} required maxLength={1000} value={draft.name} placeholder="e.g. Node.js" onChange={e=>setDraft({...draft,name:e.target.value})}/>}</Field>
      {categoryMode?<Field label="New category" required>{a=><input {...a} required maxLength={1000} value={draft.category} placeholder="e.g. Backend" onChange={e=>setDraft({...draft,category:e.target.value})}/>}</Field>:
        <Field label="Category" required>{a=><select {...a} required value={draft.category} onChange={e=>setDraft({...draft,category:e.target.value})}><option value="">Select category</option>{categories.map(x=><option key={x}>{x}</option>)}</select>}</Field>}
      <Button type="button" variant="secondary" onClick={()=>{setCategoryMode(!categoryMode);setDraft({...draft,category:''});}}>{categoryMode?'Use existing category':'+ New category'}</Button>
      <Field label="Proficiency (%)" required>{a=><input {...a} type="number" min={0} max={100} step="any" required value={Number.isNaN(draft.proficiency)?'':draft.proficiency} onChange={e=>setDraft({...draft,proficiency:e.target.valueAsNumber})}/>}</Field>
      <input aria-label="Adjust proficiency" type="range" min={0} max={100} step={1} value={Number.isFinite(draft.proficiency)?draft.proficiency:50} onChange={e=>setDraft({...draft,proficiency:Number(e.target.value)})} className="w-full accent-action"/>
      <div className="flex justify-between font-mono text-xs text-ink-muted"><span>0%</span><span>50%</span><span>100%</span></div>
      {error&&<p role="alert" className="rounded-lg border border-status-danger p-3 text-sm text-status-danger">{error}</p>}
      {discard&&<div role="alert" className="rounded-lg border border-status-warning p-3 text-sm"><p>Discard unsaved changes?</p><div className="mt-2 flex gap-2"><Button type="button" variant="danger" onClick={onClose}>Discard</Button><Button type="button" variant="secondary" onClick={()=>setDiscard(false)}>Keep editing</Button></div></div>}
      <div className="sticky bottom-0 mt-auto flex flex-wrap justify-end gap-2 border-t border-line bg-surface py-3">
        <Button type="button" variant="secondary" disabled={busy} onClick={close}>Cancel</Button>
        <Button type="submit" isLoading={busy} disabled={!!skill&&!dirty}>Save skill</Button>
      </div>
    </form>
  </Drawer>;
}
