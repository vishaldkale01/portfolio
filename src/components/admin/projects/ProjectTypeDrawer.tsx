import {useEffect,useState} from 'react';
import type {ProjectTaxonomy} from '../../../types/adminProjects';
import {typeKey} from '../../../utils/adminProjects';
import {Drawer} from '../ui/Drawer';
import {Button} from '../../Button';
import {Field} from '../../ui/Field';

export function ProjectTypeDrawer({type,busy,onClose,onSave}:{type:ProjectTaxonomy|null;busy:boolean;onClose:()=>void;onSave:(draft:{key:string;label:string},id?:string)=>Promise<string|null>}){
  const [label,setLabel]=useState(type?.label??''),[error,setError]=useState<string|null>(null),[discard,setDiscard]=useState(false);
  const key=type?.key??typeKey(label),dirty=label!==(type?.label??'');
  useEffect(()=>{if(!dirty)return;const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue='';};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);},[dirty]);
  const close=()=>{if(!busy){if(dirty)setDiscard(true);else onClose();}};
  return <Drawer title={type?'Edit project type':'Add project type'} open onClose={close}>
    <form className="space-y-5" onSubmit={async e=>{e.preventDefault();if(!key||key.length>64){setError('Choose a label that produces a key of 1–64 characters.');return;}setError(await onSave({key,label:label.trim()},type?._id));}}>
      <Field label="Display label" required>{a=><input {...a} required maxLength={100} value={label} onChange={e=>setLabel(e.target.value)}/>}</Field>
      <Field label="Stable key" hint="The key is shared by existing projects and cannot change after creation.">{a=><input {...a} value={key} readOnly/>}</Field>
      {error&&<p role="alert" className="text-status-danger">{error}</p>}
      {discard&&<div role="alert"><p>Discard unsaved changes?</p><div className="mt-2 flex gap-2"><Button type="button" variant="danger" onClick={onClose}>Discard</Button><Button type="button" variant="secondary" onClick={()=>setDiscard(false)}>Keep editing</Button></div></div>}
      <div className="sticky bottom-0 flex flex-wrap justify-end gap-2 border-t border-line bg-surface py-3"><Button type="button" variant="secondary" disabled={busy} onClick={close}>Cancel</Button><Button type="submit" isLoading={busy} disabled={!dirty}>Save type</Button></div>
    </form>
  </Drawer>;
}
