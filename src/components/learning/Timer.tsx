import {useEffect,useRef,useState} from 'react';
import {timeApi,type TimeLog} from '../../utils/learningApi';

interface TimerProps { taskId:string; activeTimer:TimeLog|null; totalTimeSpent:number; onUpdate?:()=>void; }
export default function Timer({taskId,activeTimer,totalTimeSpent,onUpdate}:TimerProps){
  const [start,setStart]=useState<string|null>(activeTimer?.startTime??null);
  const [total,setTotal]=useState(totalTimeSpent||0),[elapsed,setElapsed]=useState(0),[busy,setBusy]=useState(false),[error,setError]=useState('');
  const lock=useRef(false);
  useEffect(()=>{setStart(activeTimer?.startTime??null);},[activeTimer?.startTime,taskId]);
  useEffect(()=>{setTotal(totalTimeSpent||0);},[taskId,totalTimeSpent]);
  useEffect(()=>{
    if(!start){setElapsed(0);return;}
    const tick=()=>setElapsed(Math.max(0,Math.floor((Date.now()-Date.parse(start))/1000))||0);
    tick();const interval=window.setInterval(tick,1000);return()=>window.clearInterval(interval);
  },[start]);
  async function toggle(){
    if(lock.current)return;lock.current=true;setBusy(true);setError('');
    try{
      const response=start?await timeApi.stopTimer(taskId):await timeApi.startTimer(taskId);
      if('error'in response)throw Error(response.error);
      if(start){setTotal(n=>n+Math.max(0,response.data.duration||0));setStart(null);setElapsed(0);}
      else setStart(response.data.startTime);
      onUpdate?.();
    }catch(e){setError(e instanceof Error?e.message:'Timer request failed.');}finally{lock.current=false;setBusy(false);}
  }
  const seconds=Math.max(0,Math.floor(total+elapsed));
  const display=[Math.floor(seconds/3600),Math.floor(seconds%3600/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
  return <div className="space-y-2"><div className="flex flex-wrap items-center justify-between gap-2"><span aria-label="Total study time" className="font-mono text-lg tabular-nums">{display}</span><button type="button" onClick={()=>void toggle()} disabled={busy} className="button-secondary text-sm">{busy?'Saving…':start?'Stop timer':'Start timer'}</button></div>{error&&<p role="alert" className="text-sm text-status-danger">{error}</p>}</div>;
}
