import {useEffect,useRef,useState} from 'react';
import type {LearningExercise,LearningSubmission} from '../../utils/learningApi';
import {learningApi} from '../../utils/learningApi';
import {Button} from '../Button';
import {field,panel} from './public/LearningUI';

interface Props {taskId:string;exercise:LearningExercise;isAdmin:boolean}
export default function CodeExerciseEditor({taskId,exercise,isAdmin}:Props){
  const [language,setLanguage]=useState<'javascript'|'python'>(exercise.language??'javascript');
  const [code,setCode]=useState(exercise.starterCode??'');
  const [submissions,setSubmissions]=useState<LearningSubmission[]>([]);
  const [result,setResult]=useState<LearningSubmission|null>(null);
  const [busy,setBusy]=useState(false),[error,setError]=useState(''),[feedback,setFeedback]=useState('');
  const [historyLoading,setHistoryLoading]=useState(isAdmin),[historyError,setHistoryError]=useState('');
  const [retry,setRetry]=useState(0);
  const lock=useRef(false),workerCleanup=useRef<(()=>void)|null>(null);
  useEffect(()=>{
    let active=true;
    if(isAdmin){setHistoryLoading(true);setHistoryError('');void learningApi.getTaskSubmissions(taskId).then(r=>{if(!active)return;if('error'in r)setHistoryError(r.error);else setSubmissions(r.data);setHistoryLoading(false);});}
    return()=>{active=false;};
  },[taskId,isAdmin,retry]);
  useEffect(()=>()=>{workerCleanup.current?.();},[]);
  async function execute(save:boolean){
    if(lock.current||!code.trim()||(!isAdmin&&(save||language!=='javascript')))return;
    lock.current=true;setBusy(true);setError('');setFeedback('');setResult(null);
    try{
      if(isAdmin){
        const r=save?await learningApi.createSubmission(taskId,{language,code,status:'saved'}):await learningApi.runSubmission(taskId,{language,code});
        if('error'in r)throw Error(r.error);
        setSubmissions(old=>[r.data,...old.filter(s=>s._id!==r.data._id)]);setResult(r.data);setFeedback('Attempt saved.');
      }else{
        // Visitor-only local demo. Never evaluate stored code during render.
        const source=`self.onmessage=({data})=>{const logs=[];const console={log:(...args)=>logs.push(args.map(item=>typeof item==='object'?JSON.stringify(item):String(item)).join(' ')),warn:(...args)=>logs.push(args.map(String).join(' ')),error:(...args)=>logs.push(args.map(String).join(' '))};try{new Function('console','"use strict";\\n'+data)(console);self.postMessage({status:'success',output:logs.join('\\n')||'Code ran successfully.'});}catch(e){self.postMessage({status:'error',error:String(e.message||e)});}};`;
        const response=await new Promise<Pick<LearningSubmission,'status'|'output'|'error'>>(resolve=>{
          const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));const worker=new Worker(url);
          let timeout:number;const finish=(value:Pick<LearningSubmission,'status'|'output'|'error'>)=>{window.clearTimeout(timeout);worker.terminate();URL.revokeObjectURL(url);workerCleanup.current=null;resolve(value);};
          timeout=window.setTimeout(()=>finish({status:'timeout',error:'Local demo timed out after 2 seconds.'}),2000);
          workerCleanup.current=()=>finish({status:'error',error:'Run cancelled.'});
          worker.onmessage=e=>finish(e.data);worker.onerror=()=>finish({status:'error',error:'Local demo failed.'});worker.postMessage(code);
        });
        const date=new Date().toISOString();setResult({_id:'local',planId:'',taskId,language,code,...response,createdAt:date,updatedAt:date});
      }
    }catch(e){setError(e instanceof Error?e.message:'Unable to save or run attempt.');}finally{lock.current=false;setBusy(false);}
  }
  return <section className={panel+' space-y-3 p-3 sm:p-4'}><div className="flex flex-wrap items-end justify-between gap-2"><h3 className="font-semibold">Exercise editor</h3><label className="text-xs font-medium">Language<select className={field+' mt-1'} value={language} onChange={e=>setLanguage(e.target.value as typeof language)} disabled={busy}><option value="javascript">JavaScript</option><option value="python">Python</option></select></label></div>
    <label className="block text-sm font-medium">Code<textarea spellCheck={false} aria-label="Code" value={code} onChange={e=>setCode(e.target.value)} disabled={busy} className={field+' mt-1 min-h-[220px] resize-y font-mono text-sm leading-6'}/></label>
    <div className="flex flex-wrap gap-2"><Button onClick={()=>void execute(false)} isLoading={busy} disabled={!code.trim()||(!isAdmin&&language!=='javascript')}>{isAdmin?'Run / save attempt':'Run JS demo'}</Button>{isAdmin&&<Button variant="secondary" onClick={()=>void execute(true)} disabled={busy||!code.trim()}>Save attempt</Button>}</div>
    <p className="text-xs leading-5 text-ink-muted">{isAdmin?'The backend currently records attempts but has no secure execution runner.':'JavaScript runs locally in a temporary browser worker; attempts are not saved. Python execution is unavailable to visitors.'}</p>
    {error&&<p role="alert" className="text-sm text-status-danger">{error}</p>}{feedback&&<p role="status" className="text-sm text-status-success">{feedback}</p>}
    {result&&<div role="status" className="rounded-lg border border-line bg-canvas p-3"><p className="font-mono text-xs text-ink-muted">Output · {result.status}</p><pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-words text-sm">{result.output||result.error||'Attempt saved.'}</pre></div>}
    {isAdmin&&<div className="space-y-2"><h3 className="text-sm font-semibold">Previous attempts</h3>{historyLoading&&<p role="status" className="text-xs text-ink-muted">Loading attempts…</p>}{historyError&&<p role="alert" className="text-sm text-status-danger">{historyError} <button className="text-action-text underline" onClick={()=>setRetry(n=>n+1)}>Retry</button></p>}{submissions.map(s=><button key={s._id} disabled={busy} className="block min-h-11 w-full rounded-lg border border-line p-2 text-left text-xs text-ink-muted hover:bg-surface-raised" onClick={()=>{setLanguage(s.language);setCode(s.code);setResult(s);}}>{s.language} · {s.status} · {new Date(s.createdAt).toLocaleString()}</button>)}</div>}
  </section>;
}
