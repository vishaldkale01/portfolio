import {useEffect,useRef,useState} from 'react';
import type {IssueDraft,IssueGroup,LearningIssue,LearningProjectStates} from '../../../types/learningWorkspace';
import type {LearningPlan,LearningTask} from '../../../utils/learningApi';
import {learningApi} from '../../../utils/learningApi';
import {issueDraft,issueDraftError,issuePayload} from '../../../utils/learningIssueEditor';
import {groupLabels,issueGroups} from '../../../utils/learningWorkspace';
import {Drawer} from '../../admin/ui/Drawer';
import {ConfirmDialog} from '../../admin/ui/ConfirmDialog';
import {Button} from '../../Button';

const field='mt-1 min-h-11 w-full min-w-0 rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink';
type Props={issue?:LearningIssue;planId:string;group:IssueGroup;plans:LearningPlan[];projects:LearningProjectStates;onClose:()=>void;onSaved:(task:LearningTask)=>void};
export function IssueEditor({issue,planId,group,plans,projects,onClose,onSaved}:Props){
 const [initial]=useState(()=>issueDraft(issue,planId,group));
 const [draft,setDraft]=useState(initial);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const [confirm,setConfirm]=useState(false);
 const guard=useRef(false);
 const dirty=JSON.stringify(initial)!==JSON.stringify(draft);
 const patch=<K extends keyof IssueDraft>(key:K,value:IssueDraft[K])=>setDraft(old=>({...old,[key]:value}));
 const close=()=>{if(guard.current)return;if(dirty)setConfirm(true);else onClose();};
 useEffect(()=>{if(!dirty)return;const listener=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue='';};window.addEventListener('beforeunload',listener);return()=>window.removeEventListener('beforeunload',listener);},[dirty]);
 const state=projects[draft.planId];
 const phases=state?.status==='success'?state.detail.phases:[];
 const save=async()=>{
  if(guard.current)return;
  const problem=issueDraftError(draft);if(problem){setError(problem);return;}
  const payload=issuePayload(draft,initial,issue);
  if(issue&&!Object.keys(payload).length){onClose();return;}
  guard.current=true;setBusy(true);setError('');
  try{
   const result=issue?await learningApi.updateTask(issue.task._id,payload):await learningApi.createTask(payload);
   if('error' in result){setError(result.error);return;}
   if(!result.data?._id){setError('Unexpected save response. Refresh before retrying.');return;}
   onSaved(result.data);
  }catch{setError('Unable to save. Check the issue before retrying.');}
  finally{guard.current=false;setBusy(false);}
 };
 return <Drawer open title={issue?'Edit '+issue.reference:'New issue'} onClose={close} fixedFooter>
   <form className="flex min-h-0 flex-1 flex-col" onSubmit={e=>{e.preventDefault();void save();}}>
     <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-1 pb-3">
       <label className="block text-sm font-medium">Title<input autoFocus className={field} value={draft.title} maxLength={1000} required onChange={e=>patch('title',e.target.value)}/></label>
       <label className="block text-sm font-medium">Description<textarea rows={4} className={field} value={draft.description} onChange={e=>patch('description',e.target.value)}/>{issue&&<span className="mt-1 block text-xs text-ink-muted">Existing formatting is preserved unless you edit the description.</span>}</label>
       <label className="block text-sm font-medium">Project<select className={field} required disabled={!!issue} value={draft.planId} onChange={e=>setDraft(old=>({...old,planId:e.target.value,phaseId:''}))}><option value="">Select project</option>{plans.map(plan=><option key={plan._id} value={plan._id}>{plan.title}{plan.isPublic===false?' (private)':''}</option>)}</select></label>
       <label className="block text-sm font-medium">Milestone<select className={field} value={draft.phaseId} onChange={e=>patch('phaseId',e.target.value)}><option value="">No milestone</option>{phases.map(phase=><option key={phase._id} value={phase._id}>{phase.title}</option>)}</select></label>
       <div className="grid grid-cols-2 gap-3"><label className="text-sm font-medium">Status<select className={field} value={draft.group} onChange={e=>patch('group',e.target.value as IssueGroup)}>{issueGroups.map(item=><option key={item} value={item}>{groupLabels[item]}</option>)}</select></label><label className="text-sm font-medium">Priority<select className={field} value={draft.priority} onChange={e=>patch('priority',e.target.value as IssueDraft['priority'])}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label></div>
       <label className="block text-sm font-medium">Due date<input className={field} type="date" value={draft.dueDate} onChange={e=>patch('dueDate',e.target.value)}/></label>
       <label className="block text-sm font-medium">Labels<input className={field} placeholder="Backend, Redis, Interview" value={draft.labels} onChange={e=>patch('labels',e.target.value)}/><span className="text-xs text-ink-muted">Separate labels with commas. Admin only.</span></label>
       <section><div className="flex items-center justify-between gap-2"><h3 className="text-sm font-semibold">Subtasks · {draft.subtasks.filter(item=>item.done).length}/{draft.subtasks.length}</h3><button type="button" className="min-h-11 rounded-lg border border-line px-3 text-sm" disabled={draft.subtasks.length>=50} onClick={()=>patch('subtasks',[...draft.subtasks,{id:crypto.randomUUID(),title:'',done:false}])}>+ Add</button></div>
       <ul className="mt-2 space-y-2">{draft.subtasks.map((item,index)=><li key={item.id} className="flex items-center gap-2"><input type="checkbox" aria-label={'Complete subtask '+(index+1)} checked={item.done} className="h-5 w-5 shrink-0 accent-action" onChange={e=>patch('subtasks',draft.subtasks.map(s=>s.id===item.id?{...s,done:e.target.checked}:s))}/><input aria-label={'Subtask '+(index+1)} className={field+' mt-0 flex-1'} value={item.title} maxLength={300} required onChange={e=>patch('subtasks',draft.subtasks.map(s=>s.id===item.id?{...s,title:e.target.value}:s))}/><button type="button" aria-label={'Remove subtask '+(index+1)} className="h-11 w-11 shrink-0 rounded-lg border border-line" onClick={()=>patch('subtasks',draft.subtasks.filter(s=>s.id!==item.id))}>×</button></li>)}</ul></section>
       <p className="text-xs text-ink-muted">Lessons, exercises, notes and comments are unchanged. Labels and subtasks stay private.</p>
     </div>
     <footer className="mt-2 shrink-0 border-t border-line pt-3">{error&&<p role="alert" className="mb-2 text-sm text-status-danger">{error}</p>}<div className="flex justify-end gap-2"><Button type="button" variant="secondary" disabled={busy} onClick={close}>Cancel</Button><Button type="submit" isLoading={busy} disabled={!!issue&&!dirty}>{issue?'Save changes':'Create issue'}</Button></div></footer>
   </form>
   <ConfirmDialog open={confirm} title="Discard changes?" description="Your unsaved issue changes will be lost." confirmLabel="Discard" onCancel={()=>setConfirm(false)} onConfirm={onClose}/>
 </Drawer>;
}
