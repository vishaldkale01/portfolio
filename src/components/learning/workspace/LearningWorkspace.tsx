import {useMemo,useRef,useState} from 'react';
import {Link,useSearchParams} from 'react-router-dom';
import type {LearningFilters,LearningView,LearningIssue,IssueGroup,IssueWrite} from '../../../types/learningWorkspace';
import {useLearningWorkspace} from '../../../hooks/useLearningWorkspace';
import {filterIssues,groupStatus,groupLabels,issueCounts,issueGroups,learningIssues,learningView} from '../../../utils/learningWorkspace';
import {Icon} from '../../admin/ui/Icon';
import {State} from '../../ui/State';
import {IssueList} from './IssueList';
import {IssueDetailDrawer} from './IssueDetailDrawer';
import {LearningProjects} from './LearningProjects';
import {LearningBoard} from './LearningBoard';
import {LearningProjectDetail} from './LearningProjectDetail';
import {IssueEditor} from './IssueEditor';
import {learningApi,type LearningTask} from '../../../utils/learningApi';

const views:{id:LearningView;label:string}[]=[{id:'issues',label:'My issues'},{id:'board',label:'Board'},{id:'projects',label:'Projects'},{id:'backlog',label:'Backlog'},{id:'archive',label:'Archive'}];
const field='min-h-11 min-w-0 rounded-lg border border-line bg-surface px-3 text-sm text-ink';
export function LearningWorkspace(){
  const [params,setParams]=useSearchParams();
  const view=learningView(params.get('view'));
  const projectId=params.get('project')??'';
  const [milestone,setMilestone]=useState('');
  const [label,setLabel]=useState('');
  const [newGroup,setNewGroup]=useState<IssueGroup>('todo');
  const [query,setQuery]=useState('');
  const [priority,setPriority]=useState<LearningFilters['priority']>('all');
  const [group,setGroup]=useState<LearningFilters['group']>('all');
  const [selected,setSelected]=useState<string|null>(null);
  const {list,projects,refresh,acceptTask}=useLearningWorkspace();
  const [editor,setEditor]=useState<'new'|LearningIssue|null>(null);
  const [saving,setSaving]=useState(false);
  const [message,setMessage]=useState('');
  const [writeError,setWriteError]=useState('');
  const lock=useRef(false);
  const openNew=(group:IssueGroup)=>{setNewGroup(group);setMessage('');setWriteError('');setEditor('new');};
  const saved=(task:LearningTask)=>{acceptTask(task);setEditor(null);setSelected(null);setWriteError('');setMessage('Issue saved. Publication status is shown above.');};
  const mutateIssue=async(issue:LearningIssue,request:()=>ReturnType<typeof learningApi.updateTask>)=>{
    if(lock.current)return false;
    lock.current=true;setSaving(true);setMessage('');setWriteError('');
    try{
      const result=await request();
      if('error' in result){setWriteError(result.error);return false;}
      if(result.data?._id!==issue.task._id||result.data.planId!==issue.plan._id){setWriteError('Unexpected save response. Refresh before retrying.');return false;}
      acceptTask(result.data);setMessage('Issue saved. Publication status is shown above.');return true;
    }catch{setWriteError('Unable to save. Refresh before retrying.');return false;}
    finally{lock.current=false;setSaving(false);}
  };
  const patchIssue=(issue:LearningIssue,patch:IssueWrite)=>mutateIssue(issue,()=>learningApi.updateTask(issue.task._id,patch));
  const addNote=(issue:LearningIssue,note:string)=>mutateIssue(issue,()=>learningApi.addTaskNote(issue.task._id,note));
  const quickStatus=(issue:LearningIssue,next:IssueGroup)=>{if(next!==issue.group)void patchIssue(issue,{status:groupStatus(next)});};
  const plans=useMemo(()=>list.status==='success'?list.data:[],[list]);
  const issues=useMemo(()=>learningIssues(plans,projects),[plans,projects]);
  const active=useMemo(()=>issues.filter(issue=>issue.plan.status!=='archived'),[issues]);
  const counts=issueCounts(active);
  const filtered=filterIssues(issues,{view,query,projectId,priority,group,milestoneId:milestone,label});
  const loading=plans.filter(plan=>projects[plan._id]?.status==='loading').length;
  const errors=plans.filter(plan=>projects[plan._id]?.status==='error');
  const editablePlans=plans.filter(plan=>plan.status!=='archived'&&projects[plan._id]?.status==='success');
  const available=plans.filter(plan=>view==='archive'?plan.status==='archived':plan.status!=='archived');
  const selectedPlan=available.find(plan=>plan._id===projectId);
  const selectedState=selectedPlan?projects[selectedPlan._id]:undefined;
  const labels=Array.from(new Set(issues.filter(issue=>(!projectId||issue.plan._id===projectId)&&(view==='archive'?issue.plan.status==='archived':issue.plan.status!=='archived')).flatMap(issue=>issue.task.labels??[]))).sort();
  const navigate=(next:LearningView,id='')=>{
    const search=new URLSearchParams();
    if(next!=='issues')search.set('view',next);
    if(id)search.set('project',id);
    setParams(search);setSelected(null);setQuery('');setPriority('all');setGroup('all');setMilestone('');setLabel('');
  };
  const clear=()=>{setQuery('');setPriority('all');setGroup('all');setMilestone('');setLabel('');};
  const selectedIssue=issues.find(issue=>issue.task._id===selected)??null;
  return <div className="min-w-0 space-y-5">
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div><p className="font-mono text-xs font-semibold uppercase tracking-wider text-action-text">Learning</p><h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">Learning workspace</h1><p className="mt-1 text-sm text-ink-muted">Track your study tasks across projects.</p></div>
      <div className="flex flex-wrap gap-2"><button type="button" disabled={!editablePlans.length||saving} onClick={()=>openNew(view==='backlog'?'backlog':'todo')} className="button-primary min-h-11 rounded-lg px-3 disabled:opacity-50"><Icon name="plus" className="inline h-4 w-4"/> New issue</button><button type="button" disabled={saving||!!editor} onClick={()=>void refresh()} className={field}>Refresh</button><Link to={'/admin/learning?view=manage'+(projectId?'&project='+encodeURIComponent(projectId):'')} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-action px-3 text-sm font-semibold text-action-on hover:bg-action-hover"><Icon name="settings" className="h-4 w-4"/>Manage learning</Link></div>
    </header>
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {([{label:'Total issues',value:counts.total},{label:'In progress',value:counts['in-progress']},{label:'Completed',value:counts.done},{label:'Completion',value:counts.percentage+'%'}]).map(item=><div key={item.label} className="rounded-lg border border-line bg-surface p-3"><p className="text-xs text-ink-muted">{item.label}</p><p className="mt-1 font-mono text-xl font-semibold">{list.status==='success'&&loading===0?item.value:list.status==='success'&&issues.length?item.value:'—'}</p></div>)}
    </div>
    {message&&!selected&&<p role="status" className="rounded-lg border border-status-success p-3 text-sm text-status-success">{message}</p>}
    {writeError&&!selected&&<p role="alert" className="rounded-lg border border-status-danger p-3 text-sm text-status-danger">{writeError}</p>}
    <nav aria-label="Learning views" className="flex flex-wrap gap-1 border-b border-line">{views.map(item=><button type="button" key={item.id} aria-current={view===item.id?'page':undefined} onClick={()=>navigate(item.id,(item.id==='board'||item.id==='issues')&&(view==='board'||view==='issues')?projectId:'')} className={'min-h-11 border-b-2 px-3 text-sm font-semibold '+(view===item.id?'border-action text-action-text':'border-transparent text-ink-muted hover:text-ink')}>{item.label}</button>)}</nav>
    {list.status==='loading'?<State kind="loading" title="Loading learning projects"/>:list.status==='error'?<State kind="error" title="Unable to load learning projects" description={list.error} onRetry={()=>void refresh()}/>:<>
      {loading>0&&<p role="status" className="text-sm text-ink-muted">Loading {loading} project{loading===1?'':'s'}…</p>}
      {errors.length>0&&<div role="alert" className="rounded-lg border border-status-warning bg-surface p-3 text-sm"><p className="font-semibold text-status-warning">{errors.length} project{errors.length===1?'':'s'} could not load</p><p className="mt-1 break-words text-ink-muted">{errors.map(plan=>plan.title).join(', ')}. Counts reflect only loaded projects.</p><button type="button" className="mt-2 min-h-11 rounded-lg border border-line px-3" onClick={()=>void refresh()}>Retry projects</button></div>}
      {view==='projects'?available.length?<LearningProjects plans={available} states={projects} issues={issues} onOpen={id=>navigate('issues',id)}/>:<State kind="empty" title="No projects yet" description="Create a roadmap in the learning manager."/>:<>
        {selectedPlan&&view!=='archive'&&<LearningProjectDetail plan={selectedPlan} state={selectedState} issues={issues.filter(issue=>issue.plan._id===selectedPlan._id)} onBack={()=>navigate('projects')}/>}
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          <label className="relative min-w-0"><span className="sr-only">Search issues</span><Icon name="search" className="absolute left-3 top-3.5 h-4 w-4 text-ink-muted"/><input className={field+' w-full pl-9'} placeholder="Search issues…" value={query} onChange={e=>setQuery(e.target.value)}/></label>
          <select aria-label="Project" className={field} value={projectId} onChange={e=>{const search=new URLSearchParams(params);if(e.target.value)search.set('project',e.target.value);else search.delete('project');setParams(search);setMilestone('');setLabel('');}}><option value="">All projects</option>{available.map(plan=><option key={plan._id} value={plan._id}>{plan.title}</option>)}</select>
          <select aria-label="Priority" className={field} value={priority} onChange={e=>setPriority(e.target.value as LearningFilters['priority'])}><option value="all">All priorities</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option><option value="unset">No priority</option></select>
          {view!=='backlog'&&<select aria-label="Status" className={field} value={group} onChange={e=>setGroup(e.target.value as LearningFilters['group'])}><option value="all">All statuses</option>{issueGroups.map(item=><option key={item} value={item}>{groupLabels[item]}</option>)}</select>}
          {selectedState?.status==='success'&&<select aria-label="Milestone" className={field} value={milestone} onChange={e=>setMilestone(e.target.value)}><option value="">All milestones</option><option value="unassigned">No milestone</option>{selectedState.detail.phases.map(phase=><option key={phase._id} value={phase._id}>{phase.title}</option>)}</select>}
          <select aria-label="Label" className={field} value={label} onChange={e=>setLabel(e.target.value)}><option value="">All labels</option>{labels.map(item=><option key={item} value={item}>{item}</option>)}</select>
          <button type="button" onClick={clear} className={field}>Clear filters</button>
        </div>
        <p role="status" className="font-mono text-xs text-ink-muted">{filtered.length} issue{filtered.length===1?'':'s'}</p>
        {view==='board'?<LearningBoard issues={filtered} onSelect={issue=>{setSelected(issue.task._id);setMessage('');setWriteError('');}} onStatus={quickStatus} busy={saving} onNew={openNew} canCreate={editablePlans.length>0}/>:filtered.length?<IssueList issues={filtered} onSelect={issue=>{setSelected(issue.task._id);setMessage('');setWriteError('');}} onStatus={quickStatus} busy={saving}/>:loading?<State kind="loading" title="Loading issues"/>:<State kind="empty" title={errors.length?'No matching loaded issues':'No matching issues'} description="Try clearing filters or open the learning manager."/>}
        {view==='archive'&&available.length>0&&<><h2 className="text-lg font-semibold">Archived projects</h2><LearningProjects plans={available} states={projects} issues={issues} onOpen={id=>navigate('archive',id)}/></>}
      </>}
    </>}
    {!editor&&selectedIssue&&<IssueDetailDrawer key={selectedIssue.task._id} issue={selectedIssue} busy={saving} feedback={message} error={writeError} onPatch={patchIssue} onNote={addNote} onClose={()=>setSelected(null)} onEdit={()=>setEditor(selectedIssue)}/>}
    {editor&&<IssueEditor key={editor==='new'?'new':editor.task._id} issue={editor==='new'?undefined:editor} planId={editablePlans.some(plan=>plan._id===projectId)?projectId:editablePlans[0]?._id??''} group={newGroup} plans={editor==='new'?editablePlans:plans} projects={projects} onClose={()=>{setEditor(null);setSelected(null);}} onSaved={saved}/>}
  </div>;
}
