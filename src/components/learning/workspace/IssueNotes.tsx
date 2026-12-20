import {useState,useRef} from 'react';
import type {LearningTask} from '../../../utils/learningApi';
import {Button} from '../../Button';
import {LearningText} from './IssueMaterials';
export function IssueNotes({task,busy,onAdd,onDirty}:{task:LearningTask;busy:boolean;onAdd:(value:string)=>Promise<boolean>;onDirty:(dirty:boolean)=>void}){
 const [draft,setDraft]=useState('');
 const guard=useRef(false);
 const submit=async()=>{if(guard.current||busy||!draft.trim())return;guard.current=true;try{if(await onAdd(draft.trim())){setDraft('');onDirty(false);}}finally{guard.current=false;}};
 return <section className="space-y-3">
  <p className="text-xs text-ink-muted">Private notes are visible only to you, never in the public snapshot.</p>
  <form className="space-y-2" onSubmit={e=>{e.preventDefault();void submit();}}>
   <label className="block text-sm font-medium">Add a private note<textarea rows={3} maxLength={100000} value={draft} onChange={e=>{setDraft(e.target.value);onDirty(!!e.target.value.trim());}} className="mt-1 w-full min-w-0 rounded-lg border border-line bg-canvas p-3 text-sm" required disabled={busy}/></label>
   <Button type="submit" disabled={!draft.trim()||busy}>Save note</Button>
  </form>
  {!task.notes?.length?<p className="text-sm text-ink-muted">No private notes yet.</p>:<ul className="space-y-2">{[...task.notes].reverse().map((note,i)=><li key={note.createdAt+'-'+i} className="rounded-lg border border-line p-3"><time dateTime={note.createdAt} className="mb-1 block text-xs text-ink-muted">{note.createdAt.slice(0,10)}</time><LearningText value={note.content}/></li>)}</ul>}
 </section>;
}
