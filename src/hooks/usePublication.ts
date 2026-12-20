import {useCallback,useEffect,useRef,useState} from 'react';
import {api} from '../utils/api';
import {refreshSnapshot} from '../utils/publicSnapshot';
import type {PublicationStatus} from '../types/publicSnapshot';

export function usePublication() {
  const [status,setStatus]=useState<PublicationStatus|null>(null);
  const [saved,setSaved]=useState(0);
  const [error,setError]=useState<string|null>(null);
  const [submitting,setSubmitting]=useState(false);
  const wanted=useRef(0);
  const generation=useRef(0);
  const timer=useRef<number>();
  const alive=useRef(false);
  const retryPolls=useRef(0);
  const refreshedRevision=useRef(-1);
  const refresh=useCallback(async function load(){
    window.clearTimeout(timer.current);
    const request=++generation.current;
    const result=await api.getLive<PublicationStatus>('/publication');
    if(!alive.current||generation.current!==request)return;
    if('error' in result){setError(result.error);return;}
    const next=result.data;
    wanted.current=Math.max(wanted.current,next.revision);
    setSaved(wanted.current);
    setStatus(next);
    setError(null);
    if(next.published_revision>=wanted.current){
      retryPolls.current=0;
      if(refreshedRevision.current!==next.published_revision){refreshedRevision.current=next.published_revision;void refreshSnapshot(true);}
    }else if(!next.last_error||retryPolls.current>0){
      retryPolls.current=Math.max(0,retryPolls.current-1);
      timer.current=window.setTimeout(()=>void load(),2500);
    }
  },[]);
  useEffect(()=>{
    alive.current=true;
    void refresh();
    const onSave=(event:Event)=>{
      const revision=(event as CustomEvent<number>).detail;
      wanted.current=Math.max(wanted.current,revision);
      setSaved(wanted.current);
      retryPolls.current=8;
      void refresh();
    };
    const onFocus=()=>void refresh();
    window.addEventListener('portfolio:saved',onSave);
    window.addEventListener('focus',onFocus);
    return ()=>{alive.current=false;window.clearTimeout(timer.current);window.removeEventListener('portfolio:saved',onSave);window.removeEventListener('focus',onFocus);};
  },[refresh]);
  const publish=useCallback(async()=>{
    setSubmitting(true);setError(null);
    const result=await api.post<PublicationStatus & {queued:boolean}>('/publication/publish',{});
    if(!alive.current)return;
    setSubmitting(false);
    if('error' in result){setError(result.error);return;}
    // A queued alarm isn't published. Wait for authoritative D1 acknowledgement.
    if(result.data.queued)retryPolls.current=8;
    setStatus(result.data);
    wanted.current=Math.max(wanted.current,result.data.revision);
    setSaved(wanted.current);
    void refresh();
  },[refresh]);
  return {status,saved,error,submitting,publish,refresh,published:!!status&&status.published_revision>=saved};
}
export type Publication = ReturnType<typeof usePublication>;
