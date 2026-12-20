import {useCallback,useRef,useState} from 'react';
import type {LearningTask} from '../../../utils/learningApi';
import {learningApi,timeApi} from '../../../utils/learningApi';
import {statusOptions,newLog} from '../../../utils/publicLearning';
import {useLearningRead} from '../../../hooks/usePublicLearning';
import {Button} from '../../Button';
import {State} from '../../ui/State';
import Timer from '../Timer';
import {field,panel} from './LearningUI';
import {Link} from 'react-router-dom';
import type {DailyLogDraft} from '../../../types/publicLearning';

export function StudyControls({task,onChange,onRefresh}:{task:LearningTask;onChange:(task:LearningTask)=>void;onRefresh:()=>void}){
  const [busy,setBusy]=useState(false),[error,setError]=useState(''),[feedback,setFeedback]=useState('');
  const lock=useRef(false);
  const loadTimer=useCallback(async()=>{const r=await timeApi.getActiveTimer(task._id);if('error'in r)throw Error(r.error);return r.data;},[task._id]);
  const timer=useLearningRead(loadTimer,false);
  async function update(status:LearningTask['status']){
    if(lock.current||status===task.status)return;
    lock.current=true;setBusy(true);setError('');setFeedback('');
    try{const r=await learningApi.updateTask(task._id,{status});if('error'in r)throw Error(r.error);onChange(r.data);setFeedback('Progress saved.');}catch(e){setError(e instanceof Error?e.message:'Unable to save progress.');}finally{lock.current=false;setBusy(false);}
  }
  return <aside className="min-w-0 space-y-4">
    <section className={panel+' space-y-3 p-4'}><h2 className="font-semibold">Study session</h2><label className="block text-sm font-medium">Status<select disabled={busy} className={field+' mt-1'} value={task.status} onChange={e=>void update(e.target.value as LearningTask['status'])}>{statusOptions.map(s=><option key={s.value} value={s.value}>{s.label}</option>)}</select></label><Button className="w-full" disabled={busy} onClick={()=>void update(task.status==='completed'?'not-started':'completed')}>{task.status==='completed'?'Mark not completed':'Mark completed'}</Button>{feedback&&<p role="status" className="text-sm text-status-success">{feedback}</p>}{error&&<p role="alert" className="text-sm text-status-danger">{error}</p>}
      <div className="border-t border-line pt-3">{timer.loading&&!timer.data?<State kind="loading" title="Loading timer"/>:timer.error?<State kind="error" title="Timer unavailable" description={timer.error} onRetry={()=>void timer.refresh()}/>:timer.data&&<Timer key={task._id} taskId={task._id} activeTimer={timer.data.activeTimer} totalTimeSpent={task.totalTimeSpent} onUpdate={()=>{void timer.refresh();onRefresh();}}/>}</div>
      <Link to={'/admin/learning?view=manage&project='+task.planId} className="block text-sm font-medium text-action-text">Edit learning materials →</Link>
    </section>
    <DailyLog task={task} onSaved={onRefresh}/>
  </aside>;
}
function DailyLog({task,onSaved}:{task:LearningTask;onSaved:()=>void}){
  const [draft,setDraft]=useState(()=>newLog(task)),[busy,setBusy]=useState(false),[error,setError]=useState(''),[feedback,setFeedback]=useState('');
  const lock=useRef(false);
  const fields:{key:Exclude<keyof DailyLogDraft,'confidenceScore'>;label:string}[]=[{key:'lessonSummary',label:'What did you learn?'},{key:'practiceSummary',label:'Practice summary'},{key:'projectConnection',label:'Project connection'},{key:'doubts',label:'Doubts / blockers'},{key:'notes',label:'Notes'}];
  async function save(e:React.FormEvent){
    e.preventDefault();if(lock.current)return;lock.current=true;setBusy(true);setError('');setFeedback('');
    try{const r=await learningApi.createDailyLog(task.planId,{...draft,taskId:task._id,date:new Date().toISOString(),confidenceScore:Number(draft.confidenceScore)});if('error'in r)throw Error(r.error);setFeedback('Daily log saved.');setDraft(newLog({...task,confidenceScore:Number(draft.confidenceScore)}));onSaved();}catch(e){setError(e instanceof Error?e.message:'Unable to save log.');}finally{lock.current=false;setBusy(false);}
  }
  return <details className={panel+' p-4'}><summary className="cursor-pointer font-semibold">Private daily log</summary><form onSubmit={save} className="mt-4 space-y-3">{fields.map(f=><label key={f.key} className="block text-sm font-medium">{f.label}<textarea rows={3} className={field+' mt-1 resize-y'} value={draft[f.key]} onChange={e=>setDraft(d=>({...d,[f.key]:e.target.value}))} disabled={busy}/></label>)}<label className="block text-sm font-medium">Confidence (1–5)<input type="number" min={1} max={5} required className={field+' mt-1'} value={draft.confidenceScore} onChange={e=>setDraft(d=>({...d,confidenceScore:e.target.value}))} disabled={busy}/></label><Button type="submit" isLoading={busy} className="w-full">Save daily log</Button>{error&&<p role="alert" className="text-sm text-status-danger">{error}</p>}{feedback&&<p role="status" className="text-sm text-status-success">{feedback}</p>}</form></details>;
}
