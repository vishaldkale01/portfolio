import {useEffect,useRef,useState,type PropsWithChildren} from 'react';
import {Drawer} from '../../admin/ui/Drawer';
import {ConfirmDialog} from '../../admin/ui/ConfirmDialog';
import {Button} from '../../Button';

export const field='mt-1 min-h-11 w-full min-w-0 rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink';
export const secondary='inline-flex min-h-11 items-center rounded-lg border border-line px-3 text-sm font-medium hover:bg-surface-raised disabled:opacity-50';
export function Field({label,children}:{label:string}&PropsWithChildren){return <label className="block text-sm font-medium">{label}{children}</label>;}
export function ManagerForm({title,dirty,onClose,onSaved,save,children,saveLabel='Save'}:{title:string;dirty:boolean;onClose:()=>void;onSaved:()=>void;save:()=>Promise<void>;saveLabel?:string}&PropsWithChildren){
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[confirm,setConfirm]=useState(false);
 const lock=useRef(false);
 const close=()=>{if(!lock.current){if(dirty)setConfirm(true);else onClose();}};
 useEffect(()=>{if(!dirty&&!busy)return;const handle=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue='';};window.addEventListener('beforeunload',handle);return()=>window.removeEventListener('beforeunload',handle);},[dirty,busy]);
 const submit=async()=>{if(lock.current)return;lock.current=true;setBusy(true);setError('');try{await save();onSaved();}catch(e){setError(e instanceof Error?e.message:'Save failed. Refresh before retrying.');}finally{lock.current=false;setBusy(false);}};
 return <Drawer title={title} open onClose={close} fixedFooter><form className="flex min-h-0 flex-1 flex-col" onSubmit={e=>{e.preventDefault();void submit();}}>
 <fieldset disabled={busy} className="min-h-0 min-w-0 flex-1 space-y-4 overflow-y-auto px-1 pb-3">{children}</fieldset>
 <footer className="shrink-0 space-y-2 border-t border-line pt-3">{error&&<p role="alert" className="break-words text-sm text-status-danger">{error}</p>}<div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={close} disabled={busy}>Cancel</Button><Button type="submit" isLoading={busy} disabled={!dirty}>{saveLabel}</Button></div></footer></form>
 <ConfirmDialog open={confirm} title="Discard changes?" description="Unsaved edits will be lost." confirmLabel="Discard" onCancel={()=>setConfirm(false)} onConfirm={onClose}/></Drawer>;
}
export function requireData<T>(response:{data?:T;error?:string}):T{if(response.error||!response.data)throw new Error(response.error||'Unexpected response. Refresh before retrying.');return response.data;}
