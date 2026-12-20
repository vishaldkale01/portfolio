import {useEffect,useState} from 'react';
import type {Experience} from '../../../types';
import type {ExperienceDraft} from '../../../types/adminExperiences';
import {experienceDraft,experiencePatch,validateExperience} from '../../../utils/adminExperiences';
import {Drawer} from '../ui/Drawer';
import {Button} from '../../Button';
import {Field} from '../../ui/Field';

function ListEditor({label,values,onChange}:{label:string;values:string[];onChange:(values:string[])=>void}){
 return <fieldset className="space-y-2"><legend className="text-sm font-semibold">{label}</legend>
  {values.map((value,i)=><div key={i} className="flex items-start gap-2"><textarea aria-label={label+' '+(i+1)} rows={label==='Technologies'?1:2} className="min-h-11 min-w-0 flex-1 rounded-lg border border-line-strong bg-surface px-3 py-2" maxLength={20000} value={value} onChange={e=>onChange(values.map((x,n)=>n===i?e.target.value:x))}/><Button type="button" variant="secondary" onClick={()=>onChange(values.filter((_,n)=>n!==i))} aria-label={'Remove '+label.toLowerCase()+' '+(i+1)}>Remove</Button></div>)}
  <Button type="button" variant="secondary" size="sm" disabled={values.length>=500} onClick={()=>onChange([...values,''])}>+ Add {label==='Technologies'?'technology':'responsibility'}</Button>
 </fieldset>;
}
export function ExperienceDrawer({experience,busy,onClose,onSave}:{experience:Experience|null;busy:boolean;onClose:()=>void;onSave:(draft:Partial<ExperienceDraft>,key?:string)=>Promise<string|null>}){
 const [initial]=useState(()=>experienceDraft(experience)),[draft,setDraft]=useState(initial);
 const [error,setError]=useState<string|null>(null),[discard,setDiscard]=useState(false);
 const dirty=JSON.stringify(draft)!==JSON.stringify(initial);
 const update=<K extends keyof ExperienceDraft>(key:K,value:ExperienceDraft[K])=>setDraft(prev=>({...prev,[key]:value}));
 const close=()=>{if(!busy){if(dirty)setDiscard(true);else onClose();}};
 useEffect(()=>{if(!dirty)return;const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue='';};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);},[dirty]);
 const submit=async(e:React.FormEvent)=>{
  e.preventDefault();
  const normalized={...draft,responsibilities:JSON.stringify(initial.responsibilities)===JSON.stringify(draft.responsibilities)?draft.responsibilities:draft.responsibilities.filter(x=>x.trim()),technologies:JSON.stringify(initial.technologies)===JSON.stringify(draft.technologies)?draft.technologies:draft.technologies.filter(x=>x.trim())};
  const invalid=validateExperience(normalized,experience?initial:null);if(invalid){setError(invalid);return;}
  setError(null);const result=await onSave(experiencePatch(normalized,experience?initial:null),experience?._id);if(result)setError(result);
 };
 return <Drawer open fixedFooter title={experience?'Edit experience':'Add experience'} onClose={close}>
  <form noValidate onSubmit={submit} className="flex min-h-0 flex-1 flex-col gap-4">
   <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-1">
    <Field label="Company" required>{a=><input {...a} required maxLength={1000} value={draft.company} onChange={e=>update('company',e.target.value)}/>}</Field>
    <Field label="Role" required>{a=><input {...a} required maxLength={1000} value={draft.role} onChange={e=>update('role',e.target.value)}/>}</Field>
    <div className="grid gap-3 sm:grid-cols-2"><Field label="Start date" required>{a=><input {...a} type="date" required value={draft.startDate} onChange={e=>update('startDate',e.target.value)}/>}</Field><Field label="End date">{a=><input {...a} type="date" disabled={draft.isCurrentRole} min={draft.startDate} value={draft.endDate??''} onChange={e=>update('endDate',e.target.value||null)}/>}</Field></div>
    <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={draft.isCurrentRole} onChange={e=>setDraft(prev=>({...prev,isCurrentRole:e.target.checked,endDate:e.target.checked?null:prev.endDate}))}/>Currently working in this role</label>
    <Field label="Description" required>{a=><textarea {...a} required rows={5} maxLength={200000} value={draft.description} onChange={e=>update('description',e.target.value)}/>}</Field>
    <ListEditor label="Responsibilities" values={draft.responsibilities} onChange={xs=>update('responsibilities',xs)}/>
    <ListEditor label="Technologies" values={draft.technologies} onChange={xs=>update('technologies',xs)}/>
   </div>
   {error&&<p role="alert" className="rounded-lg border border-status-danger p-3 text-sm text-status-danger">{error}</p>}
   {discard&&<div role="alert" className="rounded-lg border border-status-warning p-3 text-sm"><p>Discard unsaved changes?</p><div className="mt-2 flex gap-2"><Button type="button" variant="danger" onClick={onClose}>Discard</Button><Button type="button" variant="secondary" onClick={()=>setDiscard(false)}>Keep editing</Button></div></div>}
   <div className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-line bg-surface pt-3"><Button type="button" variant="secondary" disabled={busy} onClick={close}>Cancel</Button><Button type="submit" isLoading={busy} disabled={!!experience&&!dirty}>Save experience</Button></div>
  </form>
 </Drawer>;
}
