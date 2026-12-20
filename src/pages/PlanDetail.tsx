import {useCallback,useState} from 'react';
import {Link,useParams} from 'react-router-dom';
import {useAdmin} from '../context/AdminContext';
import {readPlan,useLearningRead} from '../hooks/usePublicLearning';
import {completion,dateLabel,duration,filterTasks,groupTasks} from '../utils/publicLearning';
import {plainLearningText} from '../utils/learningWorkspace';
import {Progress,TaskRow,panel,field} from '../components/learning/public/LearningUI';
import {State} from '../components/ui/State';
import type {TaskFilter} from '../types/publicLearning';
import {learningApi,timeApi} from '../utils/learningApi';

export default function PlanDetail(){
  const {id}=useParams<{id:string}>();
  const {isAuthenticated,isLoading}=useAdmin();
  if(isLoading)return <State kind="loading" title="Checking session"/>;
  return <Roadmap key={id+'-'+isAuthenticated} id={id??''}/>;
}
function Roadmap({id}:{id:string}){
  const {isAuthenticated}=useAdmin();
  const load=useCallback(()=>readPlan(id,isAuthenticated),[id,isAuthenticated]);
  const {data,loading,error,refresh}=useLearningRead(load);
  const [query,setQuery]=useState('');
  const [filter,setFilter]=useState<TaskFilter>('all');
  const groups=data?groupTasks(data):[];
  const tasks=groups.flatMap(g=>g.tasks);
  const summary=completion(tasks);
  const next=tasks.find(t=>t.status!=='completed');
  return <div className="mx-auto max-w-6xl space-y-6">
    <Link className="inline-flex min-h-11 items-center text-sm font-medium text-action-text" to="/learning">← All roadmaps</Link>
    {loading&&!data&&<State kind="loading" title="Loading roadmap"/>}
    {error&&<State kind="error" title="Unable to load roadmap" description={error} onRetry={()=>void refresh()}/>}
    {data&&<>
      <header className="grid gap-5 border-b border-line pb-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0"><div className="flex flex-wrap gap-2 text-xs text-ink-muted"><span className="capitalize">{data.plan.status}</span>{dateLabel(data.plan.targetEndDate)&&<span>· Target {dateLabel(data.plan.targetEndDate)}</span>}</div><h1 className="mt-2 break-words text-3xl font-semibold sm:text-4xl">{data.plan.title}</h1>{data.plan.description&&<p className="mt-3 leading-7 text-ink-muted">{plainLearningText(data.plan.description)}</p>}{data.plan.goals?.length?<details className="mt-4 text-sm"><summary className="cursor-pointer font-medium text-action-text">Learning goals ({data.plan.goals.length})</summary><ul className="mt-2 list-disc space-y-1 pl-5 text-ink-muted">{data.plan.goals.map((g,i)=><li key={i}>{plainLearningText(g)}</li>)}</ul></details>:null}</div>
        <div className={panel+' space-y-4 p-4'}><Progress {...summary} label="Roadmap completion"/><p className="text-xs text-ink-muted">Time studied: <strong className="text-ink">{duration(tasks.reduce((n,t)=>n+(t.totalTimeSpent||0),0))}</strong></p>{next?<Link to={'/task/'+next._id} className="button-primary w-full text-sm">Continue: {next.title}</Link>:<p className="text-sm text-ink-muted">{tasks.length?'All topics completed.':'No topics yet.'}</p>}</div>
      </header>
      <div className="flex flex-wrap items-end gap-3"><label className="min-w-0 flex-1 text-sm font-medium">Find a topic<input type="search" className={field+' mt-1'} value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search topics"/></label><label className="w-full text-sm font-medium sm:w-44">Progress<select className={field+' mt-1'} value={filter} onChange={e=>setFilter(e.target.value as TaskFilter)}><option value="all">All topics</option><option value="open">Not completed</option><option value="completed">Completed</option></select></label></div>
      <p role="status" className="text-sm text-ink-muted">{filterTasks(tasks,query,filter).length} topics shown</p>
      {groups.map(({phase,tasks})=>{const shown=filterTasks(tasks,query,filter);if(!shown.length&&(query||filter!=='all'))return null;const progress=completion(tasks);return <section key={phase?._id??'unassigned'} className={panel+' overflow-hidden'}><header className="border-b border-line bg-surface-raised p-4 sm:flex sm:items-center sm:justify-between sm:gap-4"><div className="min-w-0"><h2 className="break-words font-semibold">{phase?phase.title:'Unassigned topics'}</h2>{phase?.description&&<p className="mt-1 text-sm text-ink-muted">{plainLearningText(phase.description)}</p>}</div><span className="mt-2 block shrink-0 font-mono text-xs text-ink-muted sm:mt-0">{progress.completed}/{progress.total} done</span></header>{shown.map(t=><TaskRow key={t._id} task={t}/>)}{shown.length===0&&<p className="p-4 text-sm text-ink-muted">No topics in this phase.</p>}</section>;})}
      {!filterTasks(tasks,query,filter).length&&<State kind="empty" title={tasks.length?'No matching topics':'No topics yet'}/>}
      <StudyTotals id={id}/>
      {isAuthenticated&&<RecentLogs id={id}/>}
    </>}
  </div>;
}
function RecentLogs({id}:{id:string}){
  const load=useCallback(async()=>{const r=await learningApi.getDailyLogs(id,8);if('error'in r)throw Error(r.error);return r.data;},[id]);
  const {data,loading,error,refresh}=useLearningRead(load,false);
  return <section className={panel+' space-y-3 p-4'}><h2 className="font-semibold">Recent private study logs</h2>{loading&&!data?<State kind="loading" title="Loading logs"/>:error?<State kind="error" title="Unable to load logs" description={error} onRetry={()=>void refresh()}/>:data?.length?data.map(log=><article key={log._id} className="border-t border-line pt-3"><p className="text-xs text-ink-muted">{dateLabel(log.date)}</p><p className="mt-1 whitespace-pre-wrap break-words text-sm">{plainLearningText(log.notes||log.practiceSummary||log.lessonSummary||log.doubts)}</p></article>):<p className="text-sm text-ink-muted">No logs yet.</p>}</section>;
}

function StudyTotals({id}:{id:string}){
  const load=useCallback(async()=>{const [daily,weekly,plan]=await Promise.all([timeApi.getDailyStats(),timeApi.getWeeklyStats(),timeApi.getPlanStats(id)]);return {today:'data'in daily?daily.data.totalSeconds:null,week:'data'in weekly?weekly.data.totalSeconds:null,plan:'data'in plan?plan.data.totalSeconds:null};},[id]);
  const {data,loading,error,refresh}=useLearningRead(load,false);
  return <section className={panel+' p-4'}><h2 className="font-semibold">Study time</h2>{loading&&!data?<p role="status" className="mt-2 text-sm text-ink-muted">Loading study time…</p>:error?<State kind="error" title="Study time unavailable" description={error} onRetry={()=>void refresh()}/>:data&&<div className="mt-3 grid grid-cols-3 gap-2 text-sm">{([{label:'Today',value:data.today},{label:'This week',value:data.week},{label:'Roadmap',value:data.plan}]).map(m=><div key={m.label}><p className="text-xs text-ink-muted">{m.label}</p><p className="mt-1 font-mono">{m.value===null?'Unavailable':duration(m.value)}</p></div>)}</div>}</section>;
}
