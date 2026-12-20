import {useEffect,useState} from 'react';
import {useNavigate} from 'react-router-dom';
import type {IssueDetailSection,IssueGroup,IssueWrite,LearningIssue} from '../../../types/learningWorkspace';
import {boardGroups,groupLabels,groupStatus} from '../../../utils/learningWorkspace';
import {subtaskPatch,taskMaterials} from '../../../utils/learningIssueDetail';
import {ConfirmDialog} from '../../admin/ui/ConfirmDialog';
import {Drawer} from '../../admin/ui/Drawer';
import {Tag} from '../../ui/Tag';
import {IssueStatus} from './IssueStatus';
import {IssueMaterials,LearningText} from './IssueMaterials';
import {IssueNotes} from './IssueNotes';
import {IssueDiscussion} from './IssueDiscussion';

type Props={issue:LearningIssue;onClose:()=>void;onEdit:()=>void;busy:boolean;feedback:string;error:string;onPatch:(issue:LearningIssue,patch:IssueWrite)=>Promise<boolean>;onNote:(issue:LearningIssue,note:string)=>Promise<boolean>};
export function IssueDetailDrawer({issue,onClose,onEdit,busy,feedback,error,onPatch,onNote}:Props){
 const [section,setSection]=useState<IssueDetailSection>('overview');
 const navigate=useNavigate();
 const [noteDirty,setNoteDirty]=useState(false);
 const [discussionDirty,setDiscussionDirty]=useState(false);
 const [discussionBusy,setDiscussionBusy]=useState(false);
 const [discussionVisited,setDiscussionVisited]=useState(false);
 const [pendingAction,setPendingAction]=useState<(()=>void)|null>(null);
 const dirty=noteDirty||discussionDirty;
 const locked=busy||discussionBusy;
 const leave=(action:()=>void)=>{if(locked)return;if(dirty)setPendingAction(()=>action);else action();};
 useEffect(()=>{if(!dirty)return;const handler=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue='';};window.addEventListener('beforeunload',handler);return()=>window.removeEventListener('beforeunload',handler);},[dirty]);
 const task=issue.task;
 const subtasks=task.subtasks??[];
 const completed=subtasks.filter(item=>item.done).length;
 const materials=taskMaterials(task);
 const materialCount=materials.lessons.length+materials.legacy.length+materials.exercises.length+materials.resources.length+materials.flashcards.length+(materials.aim?1:0);
 const tabs:{id:IssueDetailSection;label:string}[]=[{id:'overview',label:'Overview'},{id:'materials',label:'Materials'+(materialCount?' ('+materialCount+')':'')},{id:'notes',label:'Notes'+(task.notes?.length?' ('+task.notes.length+')':'')},{id:'discussion',label:'Discussion'}];
 const status=(next:IssueGroup)=>{if(next!==issue.group)void onPatch(issue,{status:groupStatus(next)});};
 return <Drawer title={issue.reference} open onClose={()=>leave(onClose)} fixedFooter>
  <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-1 pb-3">
   <header><h3 className="break-words text-xl font-semibold">{task.title}</h3><div className="mt-2 flex flex-wrap items-center gap-2"><IssueStatus group={issue.group} label/>{task.priority&&<Tag tone={task.priority==='high'?'warning':'neutral'}>{task.priority} priority</Tag>}<Tag>{issue.plan.isPublic===false?'Private project':'Public project'}</Tag></div></header>
   <label className="block text-sm font-medium">Status<select value={issue.group} disabled={busy} onChange={e=>status(e.target.value as IssueGroup)} className="mt-1 min-h-11 w-full rounded-lg border border-line bg-canvas px-3">{boardGroups.map(group=><option key={group} value={group}>{groupLabels[group]}</option>)}</select></label>
   {feedback&&<p role="status" className="text-sm text-status-success">{feedback}</p>}{error&&<p role="alert" className="text-sm text-status-danger">{error}</p>}
   <nav aria-label="Issue details" className="flex flex-wrap border-b border-line">{tabs.map(item=><button type="button" key={item.id} aria-current={section===item.id?'page':undefined} className={'min-h-11 border-b-2 px-2 text-sm font-semibold '+(section===item.id?'border-action text-action-text':'border-transparent text-ink-muted')} onClick={()=>{setSection(item.id);if(item.id==='discussion')setDiscussionVisited(true);}}>{item.label}</button>)}</nav>
   {section==='overview'&&<>
    <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 rounded-lg border border-line p-3 text-sm"><dt className="text-ink-muted">Project</dt><dd className="break-words">{issue.plan.title}</dd><dt className="text-ink-muted">Milestone</dt><dd className="break-words">{issue.milestone}</dd><dt className="text-ink-muted">Stored status</dt><dd>{task.status}</dd>{task.dueDate&&<><dt className="text-ink-muted">Due</dt><dd>{task.dueDate.slice(0,10)}</dd></>}</dl>
    <section><h4 className="mb-2 font-semibold">Description</h4>{task.description?<LearningText value={task.description}/>:<p className="text-sm text-ink-muted">No description yet.</p>}</section>
    {!!task.labels?.length&&<section><h4 className="mb-2 font-semibold">Labels</h4><div className="flex flex-wrap gap-1">{task.labels.map(label=><Tag key={label}>{label}</Tag>)}</div></section>}
    <section className="space-y-2"><h4 className="font-semibold">Checklist · {completed}/{subtasks.length}</h4>{subtasks.length?<><div role="progressbar" aria-label="Checklist completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(100*completed/subtasks.length)} className="h-2 overflow-hidden rounded-full bg-surface-raised"><div className="h-full bg-action" style={{width:100*completed/subtasks.length+'%'}}/></div><ul className="space-y-1">{subtasks.map(item=><li key={item.id}><label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-line p-2 text-sm"><input type="checkbox" checked={item.done} disabled={busy} className="h-5 w-5 shrink-0 accent-action" onChange={e=>{const patch=subtaskPatch(task,item.id,e.target.checked);if(patch)void onPatch(issue,patch);}}/><span className={'min-w-0 break-words '+(item.done?'text-ink-muted line-through':'')}>{item.title}</span></label></li>)}</ul></>:<p className="text-sm text-ink-muted">No checklist items. Add them with Edit issue.</p>}</section>
   </>}
   {section==='materials'&&<IssueMaterials task={task}/>}
   <div hidden={section!=='notes'}><IssueNotes task={task} busy={busy} onAdd={value=>onNote(issue,value)} onDirty={setNoteDirty}/></div>
   {discussionVisited&&<div hidden={section!=='discussion'}><IssueDiscussion taskId={task._id} isPublic={issue.plan.isPublic!==false} onDirty={setDiscussionDirty} onBusy={setDiscussionBusy}/></div>}
  </div>
  <footer className="mt-2 flex shrink-0 flex-wrap gap-2 border-t border-line pt-3"><button type="button" disabled={locked} onClick={()=>leave(onEdit)} className="button-primary min-h-11 rounded-lg px-3 text-sm">Edit issue</button>{issue.plan.isPublic!==false&&<button type="button" disabled={locked} className="button-secondary inline-flex min-h-11 items-center rounded-lg px-3 text-sm" onClick={()=>leave(()=>navigate('/task/'+encodeURIComponent(task._id)))}>Study page</button>}<button type="button" disabled={locked} className="inline-flex min-h-11 items-center text-sm text-action-text" onClick={()=>leave(()=>navigate('/admin/learning?view=manage&project='+encodeURIComponent(issue.plan._id)+'&task='+encodeURIComponent(task._id)))}>Learning manager</button></footer>
  <ConfirmDialog open={!!pendingAction} title="Discard unsaved text?" description="Your unsaved note or reply will be lost." confirmLabel="Discard" onCancel={()=>setPendingAction(null)} onConfirm={()=>{const action=pendingAction;setPendingAction(null);action?.();}}/>
 </Drawer>;
}
