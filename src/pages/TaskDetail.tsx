import {useCallback,useRef,useState} from 'react';
import {Link,useParams} from 'react-router-dom';
import {useAdmin} from '../context/AdminContext';
import {readStudy,useLearningRead} from '../hooks/usePublicLearning';
import {completion,dateLabel,duration,groupTasks} from '../utils/publicLearning';
import {Progress,Status,TaskRow,panel} from '../components/learning/public/LearningUI';
import {StudyLesson,StudyPractice} from '../components/learning/public/StudyContent';
import {PublicLearningEvidence} from '../components/learning/public/PublicLearningEvidence';
import {StudyDiscussion} from '../components/learning/public/StudyDiscussion';
import {StudyControls} from '../components/learning/public/StudyControls';
import {State} from '../components/ui/State';
import type {StudyTab} from '../types/publicLearning';
import type {LearningTask} from '../utils/learningApi';

export default function TaskDetail(){
  const {taskId}=useParams<{taskId:string}>();
  const {isAuthenticated,isLoading}=useAdmin();
  if(isLoading)return <State kind="loading" title="Checking session"/>;
  return <Study key={taskId+'-'+isAuthenticated} taskId={taskId??''} admin={isAuthenticated}/>;
}
const adminTabs:{id:StudyTab;label:string}[]=[{id:'lesson',label:'Lesson'},{id:'practice',label:'Practice'},{id:'discussion',label:'Discussion'}];
const publicTabs:{id:StudyTab;label:string}[]=[{id:'lesson',label:'Learning evidence'},{id:'discussion',label:'Discussion'}];
function Study({taskId,admin}:{taskId:string;admin:boolean}){
  const load=useCallback(()=>readStudy(taskId,admin),[taskId,admin]);
  const state=useLearningRead(load,!admin);
  const [tab,setActiveTab]=useState<StudyTab>('lesson');
  const [visited,setVisited]=useState<StudyTab[]>(['lesson']);
  const setTab=(value:StudyTab)=>{setActiveTab(value);setVisited(old=>old.includes(value)?old:[...old,value]);};
  const [outline,setOutline]=useState(false),[controls,setControls]=useState(false);
  const buttons=useRef<(HTMLButtonElement|null)[]>([]);
  const data=state.data;
  if(!data)return <div className="mx-auto max-w-4xl p-4"><Link to="/learning" className="mb-4 inline-flex min-h-11 items-center text-sm text-action-text">← All roadmaps</Link><State kind={state.error?'error':'loading'} title={state.error?'Unable to open topic':'Loading topic'} description={state.error??undefined} onRetry={()=>void state.refresh()}/></div>;
  const {task,detail}=data,groups=groupTasks(detail),all=groups.flatMap(g=>g.tasks),idx=all.findIndex(t=>t._id===taskId);
  const phase=groups.find(g=>g.tasks.some(t=>t._id===taskId))?.phase;
  const tabs=admin?adminTabs:publicTabs;
  function onChange(updated:LearningTask){if(!data)return;state.setData({task:updated,detail:{...data.detail,tasks:data.detail.tasks.map(t=>t._id===updated._id?updated:t)}});}
  return <div className="mx-auto max-w-[1440px] space-y-4 px-4 pb-24 pt-5 sm:px-6">
    <nav aria-label="Learning breadcrumb" className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-muted"><Link to="/learning" className="text-action-text">Learning</Link><span aria-hidden="true">/</span><Link to={'/learning/'+detail.plan._id} className="break-words text-action-text">{detail.plan.title}</Link><span aria-hidden="true">/</span><span>{phase?.title??'Unassigned'}</span></nav>
    {state.error&&<State kind="error" title="Unable to refresh topic" description={state.error} onRetry={()=>void state.refresh()}/>}
    <div className="flex flex-wrap gap-2 2xl:hidden"><button aria-expanded={outline} aria-controls="study-outline" onClick={()=>setOutline(v=>!v)} className="button-secondary text-sm lg:hidden">{outline?'Hide topics':'Show topics'}</button>{admin&&<button aria-expanded={controls} aria-controls="study-controls" onClick={()=>setControls(v=>!v)} className="button-secondary text-sm 2xl:hidden">{controls?'Hide study controls':'Study controls'}</button>}</div>
    <div className={'grid items-start gap-4 lg:grid-cols-[240px_minmax(0,1fr)] '+(admin?'2xl:grid-cols-[240px_minmax(0,1fr)_300px]':'')}>
      <aside id="study-outline" className={panel+' min-w-0 overflow-hidden '+(outline?'block':'hidden lg:block')}><div className="space-y-3 p-4"><h2 className="font-semibold">Roadmap topics</h2><Progress {...completion(all)} label="Roadmap completion"/></div><nav aria-label="Roadmap topics" className="max-h-[68vh] overflow-y-auto">{groups.map(g=><section key={g.phase?._id??'unassigned'}><h3 className="border-y border-line bg-surface-raised px-3 py-2 text-xs font-medium text-ink-muted">{g.phase?.title??'Unassigned'}</h3>{g.tasks.map(t=><TaskRow key={t._id} task={t} active={t._id===taskId}/>)}</section>)}</nav></aside>
      <div className="min-w-0 space-y-4 lg:col-start-2 2xl:row-start-1">
        <article className={panel+' min-w-0'}>
          <header className="space-y-3 border-b border-line p-4 sm:p-6"><div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted"><Status status={task.status}/><span>Topic {idx+1} of {all.length}</span>{task.priority&&<span className="capitalize">{task.priority} priority</span>}{dateLabel(task.dueDate)&&<span>Due {dateLabel(task.dueDate)}</span>}</div><h1 className="break-words text-2xl font-semibold leading-tight sm:text-3xl">{task.title}</h1><div className="flex flex-wrap gap-3 text-sm text-ink-muted">{task.totalTimeSpent>0&&<span>Studied {duration(task.totalTimeSpent)}</span>}{typeof task.confidenceScore==='number'&&<span>Confidence {task.confidenceScore}{task.confidenceScore>5?'/10':'/5'}</span>}{task.status==='completed'&&dateLabel(task.completedAt)&&<span>Completed {dateLabel(task.completedAt)}</span>}</div></header>
          <div role="tablist" aria-label="Study sections" className="flex flex-wrap border-b border-line px-3 sm:px-5">{tabs.map((item,i)=><button key={item.id} ref={el=>{buttons.current[i]=el;}} id={'tab-'+item.id} aria-controls={'panel-'+item.id} role="tab" aria-selected={tab===item.id} tabIndex={tab===item.id?0:-1} onClick={()=>setTab(item.id)} onKeyDown={e=>{let next=i;if(e.key==='ArrowRight')next=(i+1)%tabs.length;else if(e.key==='ArrowLeft')next=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')next=0;else if(e.key==='End')next=tabs.length-1;else return;e.preventDefault();setTab(tabs[next].id);buttons.current[next]?.focus();}} className={'min-h-12 border-b-2 px-3 text-sm font-medium sm:px-5 '+(tab===item.id?'border-action text-action-text':'border-transparent text-ink-muted hover:text-ink')}>{item.label}</button>)}</div>
          <div className="p-4 sm:p-6">
            <section role="tabpanel" id="panel-lesson" aria-labelledby="tab-lesson" hidden={tab!=='lesson'} tabIndex={0}>{admin?<StudyLesson task={task}/>:<PublicLearningEvidence task={task}/>}</section>
            {admin&&<section role="tabpanel" id="panel-practice" aria-labelledby="tab-practice" hidden={tab!=='practice'} tabIndex={0}>{visited.includes('practice')&&<StudyPractice task={task} admin={admin}/>}</section>}
            <section role="tabpanel" id="panel-discussion" aria-labelledby="tab-discussion" hidden={tab!=='discussion'} tabIndex={0}>{visited.includes('discussion')&&<StudyDiscussion taskId={taskId} admin={admin}/>}</section>
          </div>
        </article>
        <nav aria-label="Previous and next topics" className="flex flex-wrap justify-between gap-2">{idx>0?<Link to={'/task/'+all[idx-1]._id} className="button-secondary text-sm">← Previous topic</Link>:<span/>}{idx<all.length-1?<Link to={'/task/'+all[idx+1]._id} className="button-primary text-sm">Next topic →</Link>:<Link to={'/learning/'+detail.plan._id} className="button-secondary text-sm">Back to roadmap</Link>}</nav>
      </div>
      {admin&&<div id="study-controls" className={'min-w-0 order-first lg:order-none lg:col-start-2 2xl:col-start-3 2xl:row-start-1 '+(controls?'block':'hidden 2xl:block')}><StudyControls task={task} onChange={onChange} onRefresh={()=>void state.refresh()}/></div>}
    </div>
  </div>;
}
