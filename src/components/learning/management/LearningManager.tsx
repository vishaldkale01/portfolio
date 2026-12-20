import {lazy,Suspense,useMemo,useRef,useState} from 'react';
import {Link,useSearchParams} from 'react-router-dom';
import {useLearningWorkspace} from '../../../hooks/useLearningWorkspace';
import {learningApi,type LearningPlan,type LearningTask,type Phase} from '../../../utils/learningApi';
import {learningIssues} from '../../../utils/learningWorkspace';
import {planStatuses,taskStatuses} from '../../../utils/learningManagement';
import type {LearningIssue,IssueWrite} from '../../../types/learningWorkspace';
import {State} from '../../ui/State';
import {ConfirmDialog} from '../../admin/ui/ConfirmDialog';
import {IssueEditor} from '../workspace/IssueEditor';
import {IssueDetailDrawer} from '../workspace/IssueDetailDrawer';
import {ProjectForm,MilestoneForm} from './ProjectForms';
import {ImportForm} from './ImportForm';
import {BatchIssueForm} from './BatchIssueForm';
import {field,secondary} from './ManagerForm';
const MaterialEditor=lazy(()=>import('./MaterialEditor'));
type Editor={kind:'project';plan?:LearningPlan}|{kind:'milestone';phase?:Phase}|{kind:'import-project'|'import-milestone'|'batch'}|{kind:'issue';issue?:LearningIssue}|{kind:'materials';task:LearningTask};
type DeleteAction={title:string;description:string;run:()=>Promise<{error?:string}|{data:unknown}>};
export default function LearningManager(){
 const [params,setParams]=useSearchParams();
 const {list,projects,refresh,acceptTask}=useLearningWorkspace();
 const plans=useMemo(()=>list.status==='success'?list.data:[],[list]);
 const issues=useMemo(()=>learningIssues(plans,projects),[plans,projects]);
 const selectedId=params.get('project')??'';
 const selected=plans.find(x=>x._id===selectedId);
 const detailState=selected?projects[selected._id]:undefined;
 const detail=detailState?.status==='success'?detailState.detail:undefined;
 const [query,setQuery]=useState(''),[filter,setFilter]=useState('all'),[taskQuery,setTaskQuery]=useState(''),[milestone,setMilestone]=useState('');
 const [editor,setEditor]=useState<Editor|null>(null),[confirm,setConfirm]=useState<DeleteAction|null>(null);
 const [issueId,setIssueId]=useState(params.get('task')??'');
 const [busy,setBusy]=useState(false),[feedback,setFeedback]=useState(''),[error,setError]=useState('');
 const lock=useRef(false),partial=useRef(false);
 const select=(id:string)=>{setParams({view:'manage',...(id?{project:id}:{})});setMilestone('');setTaskQuery('');setIssueId('');};
 const open=(next:Editor)=>{setFeedback('');setError('');partial.current=false;setEditor(next);};
 const close=()=>{setEditor(null);if(partial.current){partial.current=false;void refresh();}};
 const saved=()=>{setEditor(null);setFeedback('Saved. Publication status is shown above.');void refresh();};
 const mutate=async(run:()=>Promise<{error?:string}|{data:unknown}>,message='Saved. Publication status is shown above.')=>{
  if(lock.current)return false;lock.current=true;setBusy(true);setError('');setFeedback('');
  try{const result=await run();if('error' in result&&result.error){setError(result.error);return false;}setFeedback(message);return true;}catch{setError('Request failed. Refresh before retrying.');return false;}finally{lock.current=false;setBusy(false);}
 };
 const patch=async(issue:LearningIssue,patch:IssueWrite)=>mutate(async()=>{const res=await learningApi.updateTask(issue.task._id,patch);if('error' in res)return {error:res.error};if(!res.data?._id)return {error:'Unexpected save response.'};acceptTask(res.data);return {};});
 const note=(issue:LearningIssue,value:string)=>mutate(async()=>{const res=await learningApi.addTaskNote(issue.task._id,value);if('error' in res)return {error:res.error};if(!res.data?._id)return {error:'Unexpected note response.'};acceptTask(res.data);return {};});
 const deletePlan=(plan:LearningPlan)=>setConfirm({title:'Delete '+plan.title+'?',description:'This removes the roadmap and its related milestones, issues, logs and submissions. This cannot be undone.',run:()=>learningApi.deletePlan(plan._id)});
 const deletePhase=(phase:Phase)=>setConfirm({title:'Delete '+phase.title+'?',description:'Issues in this milestone will become unassigned. The milestone will be deleted.',run:()=>learningApi.deletePhase(phase._id)});
 const deleteTask=(task:LearningTask)=>setConfirm({title:'Delete '+task.title+'?',description:'This permanently deletes the issue and its related records, including its learning content.',run:()=>learningApi.deleteTask(task._id)});
 const visible=plans.filter(x=>(filter==='all'||x.status===filter)&&x.title.toLowerCase().includes(query.toLowerCase()));
 const selectedIssue=issues.find(x=>x.task._id===issueId);
 const rows=issues.filter(x=>x.plan._id===selectedId&&(!milestone||(milestone==='unassigned'?!x.task.phaseId:x.task.phaseId===milestone))&&x.task.title.toLowerCase().includes(taskQuery.toLowerCase()));
 const preview=selected?.isPublic!==false;
 return <div className="min-w-0 space-y-5">
 <header className="flex flex-wrap items-start justify-between gap-3"><div><Link to="/admin/learning" className="text-sm text-action-text">← Learning workspace</Link><h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Manage learning</h1><p className="text-sm text-ink-muted">Projects, milestones and study content.</p></div><div className="flex flex-wrap gap-2"><button type="button" className="button-primary min-h-11 rounded-lg px-3 text-sm" onClick={()=>open({kind:'project'})} disabled={busy}>New project</button><button type="button" className={secondary} onClick={()=>open({kind:'import-project'})} disabled={busy}>Import JSON</button><button type="button" className={secondary} disabled={busy} onClick={()=>void refresh()}>Refresh</button></div></header>
 {feedback&&<p role="status" className="rounded-lg border border-status-success p-3 text-sm text-status-success">{feedback}</p>}{error&&<p role="alert" className="rounded-lg border border-status-danger p-3 text-sm text-status-danger">{error}</p>}
 {list.status==='loading'?<State kind="loading" title="Loading projects"/>:list.status==='error'?<State kind="error" title="Unable to load projects" description={list.error} onRetry={()=>void refresh()}/>:<div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,270px)_minmax(0,1fr)]">
 <aside className="min-w-0 space-y-3 rounded-lg border border-line bg-surface p-3"><div className="flex items-center justify-between"><h2 className="font-semibold">Projects</h2><span className="font-mono text-xs text-ink-muted">{plans.length}</span></div><input aria-label="Search projects" placeholder="Search projects…" className={field} value={query} onChange={e=>setQuery(e.target.value)}/><select aria-label="Filter projects" className={field} value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All statuses</option>{planStatuses.map(x=><option key={x}>{x}</option>)}</select>
 <ul className="max-h-96 space-y-1 overflow-y-auto xl:max-h-[62dvh]">{visible.map(plan=><li key={plan._id}><button type="button" disabled={busy} aria-current={selectedId===plan._id?'page':undefined} onClick={()=>select(plan._id)} className={'w-full rounded-lg border p-3 text-left '+(selectedId===plan._id?'border-action bg-surface-raised':'border-transparent hover:bg-surface-raised')}><span className="block break-words text-sm font-medium">{plan.title}</span><span className="text-xs text-ink-muted">{plan.status} · {plan.isPublic===false?'Private':'Public'}</span></button></li>)}</ul>{!visible.length&&<p className="text-sm text-ink-muted">No matching projects.</p>}
 <button type="button" className={secondary+' w-full justify-center'} disabled={busy} onClick={()=>setConfirm({title:'Create Developer Practice Roadmap?',description:'Use the existing roadmap seed operation. Existing data is not intentionally overwritten.',run:()=>learningApi.seedPythonAlgoRoadmap()})}>Create practice roadmap</button></aside>
 <section className="min-w-0 space-y-4">
 {!selected?<State kind="empty" title="Select a project" description="Choose a project to manage its milestones and issues."/>:detailState?.status==='loading'||!detailState?<State kind="loading" title="Loading project"/>:detailState.status==='error'?<State kind="error" title="Unable to load project" description={detailState.error} onRetry={()=>void refresh()}/>:detail&&<>
 <div className="space-y-3 rounded-lg border border-line bg-surface p-4"><div className="flex flex-wrap items-start justify-between gap-2"><div className="min-w-0"><div className="text-xs font-medium text-ink-muted">{selected.status} · {preview?'Public':'Private'}</div><h2 className="break-words text-xl font-semibold">{selected.title}</h2></div><div className="flex flex-wrap gap-2"><button type="button" className={secondary} onClick={()=>open({kind:'project',plan:selected})}>Edit project</button><button type="button" className={secondary} disabled={busy} onClick={async()=>{if(await mutate(()=>learningApi.updatePlan(selected._id,{isPublic:!preview})))void refresh();}}>{preview?'Make private':'Make public'}</button>{preview&&<Link className={secondary} to={'/learning/'+encodeURIComponent(selected._id)}>Public preview</Link>}<button type="button" className={secondary+' text-status-danger'} onClick={()=>deletePlan(selected)}>Delete</button></div></div>
 <p className="break-words text-sm text-ink-muted">{selected.description}</p><div className="flex flex-wrap gap-4 font-mono text-xs text-ink-muted"><span>{detail.phases.length} milestones</span><span>{detail.tasks.filter(x=>x.status==='completed').length}/{detail.tasks.length} completed</span>{selected.targetEndDate&&<span>Target {selected.targetEndDate.slice(0,10)}</span>}</div></div>
 <section className="space-y-2"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold">Milestones</h3><div className="flex flex-wrap gap-2"><button className={secondary} type="button" onClick={()=>open({kind:'milestone'})}>Add milestone</button><button className={secondary} type="button" onClick={()=>open({kind:'import-milestone'})}>Import milestone</button></div></div>
 <div className="grid gap-2 sm:grid-cols-2">{[...detail.phases].sort((a,b)=>a.order-b.order).map(phase=><div key={phase._id} className="min-w-0 rounded-lg border border-line bg-surface p-3"><button type="button" className="w-full break-words text-left text-sm font-semibold hover:text-action-text" onClick={()=>setMilestone(phase._id)}>{phase.order}. {phase.title}</button><p className="mt-1 text-xs text-ink-muted">{phase.status} · {detail.tasks.filter(x=>x.phaseId===phase._id&&x.status==='completed').length}/{detail.tasks.filter(x=>x.phaseId===phase._id).length} complete</p><div className="mt-2 flex flex-wrap gap-2"><button type="button" className={secondary} onClick={()=>open({kind:'milestone',phase})}>Edit</button><button type="button" className={secondary+' text-status-danger'} onClick={()=>deletePhase(phase)}>Delete</button></div></div>)}</div>{!detail.phases.length&&<p className="text-sm text-ink-muted">No milestones yet.</p>}</section>
 <section className="space-y-3"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold">Issues · {rows.length}</h3><div className="flex flex-wrap gap-2"><button type="button" className="button-primary min-h-11 rounded-lg px-3 text-sm" onClick={()=>open({kind:'issue'})}>New issue</button><button type="button" className={secondary} onClick={()=>open({kind:'batch'})}>Bulk add</button></div></div>
 <div className="grid gap-2 sm:grid-cols-2"><input className={field} aria-label="Search project issues" placeholder="Search issues…" value={taskQuery} onChange={e=>setTaskQuery(e.target.value)}/><select className={field} aria-label="Filter milestone" value={milestone} onChange={e=>setMilestone(e.target.value)}><option value="">All milestones</option><option value="unassigned">Unassigned</option>{detail.phases.map(x=><option key={x._id} value={x._id}>{x.title}</option>)}</select></div>
 <ul className="divide-y divide-line rounded-lg border border-line bg-surface">{rows.map(issue=><li key={issue.task._id} className="space-y-2 p-3"><button className="block w-full break-words text-left text-sm font-semibold hover:text-action-text" type="button" onClick={()=>setIssueId(issue.task._id)}><span className="mr-2 font-mono text-xs text-ink-muted">{issue.reference}</span>{issue.task.title}</button><div className="grid gap-2 sm:grid-cols-3"><select aria-label={'Status '+issue.task.title} className={field} disabled={busy} value={issue.task.status} onChange={e=>void patch(issue,{status:e.target.value as LearningTask['status']})}>{taskStatuses.map(x=><option key={x}>{x}</option>)}</select><select aria-label={'Priority '+issue.task.title} className={field} disabled={busy} value={issue.task.priority??'medium'} onChange={e=>void patch(issue,{priority:e.target.value as LearningTask['priority']})}>{['low','medium','high'].map(x=><option key={x}>{x}</option>)}</select><input aria-label={'Due date '+issue.task.title} className={field} type="date" value={issue.task.dueDate?.slice(0,10)??''} disabled={busy} onChange={e=>void patch(issue,{dueDate:e.target.value||null})}/></div><div className="flex flex-wrap gap-2"><button className={secondary} type="button" onClick={()=>open({kind:'issue',issue})}>Edit</button><button className={secondary} type="button" onClick={()=>open({kind:'materials',task:issue.task})}>Materials</button><button className={secondary+' text-status-danger'} type="button" onClick={()=>deleteTask(issue.task)}>Delete</button></div></li>)}</ul>{!rows.length&&<State kind="empty" title="No matching issues"/>}</section>
 </>}
 </section></div>}
 {editor?.kind==='project'&&<ProjectForm plan={editor.plan} onSelect={select} onClose={close} onSaved={saved}/>}
 {editor?.kind==='milestone'&&detail&&<MilestoneForm detail={detail} phase={editor.phase} onClose={close} onSaved={saved}/>}
 {editor?.kind==='import-project'&&<ImportForm onSelect={select} onPartial={()=>{partial.current=true;}} onClose={close} onSaved={saved}/>}
 {editor?.kind==='import-milestone'&&detail&&<ImportForm detail={detail} onSelect={select} onPartial={()=>{partial.current=true;}} onClose={close} onSaved={saved}/>}
 {editor?.kind==='batch'&&detail&&<BatchIssueForm detail={detail} onPartial={()=>{partial.current=true;}} onClose={close} onSaved={saved}/>}
 {editor?.kind==='issue'&&<IssueEditor issue={editor.issue} planId={selectedId} group="todo" plans={plans} projects={projects} onClose={close} onSaved={task=>{acceptTask(task);setEditor(null);setIssueId('');setFeedback('Issue saved. Publication status is shown above.');}}/>}
 {editor?.kind==='materials'&&<Suspense fallback={<State kind="loading" title="Loading material editor"/>}><MaterialEditor task={editor.task} onClose={close} onSaved={saved}/></Suspense>}
 {!editor&&selectedIssue&&<IssueDetailDrawer issue={selectedIssue} busy={busy} feedback={feedback} error={error} onClose={()=>setIssueId('')} onEdit={()=>open({kind:'issue',issue:selectedIssue})} onPatch={patch} onNote={note}/>}
 <ConfirmDialog open={!!confirm} title={confirm?.title??''} description={confirm?.description??''} confirmLabel="Confirm" busy={busy} onCancel={()=>setConfirm(null)} onConfirm={async()=>{if(!confirm)return;if(await mutate(confirm.run)){setConfirm(null);setIssueId('');void refresh();}}}/>
 </div>;
}
