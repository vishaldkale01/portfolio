import {useCallback,useEffect,useRef,useState} from 'react';
import {api} from '../utils/api';
import type {ApiResponse,Experience} from '../types';
import type {ExperienceDraft,ExperienceUndo} from '../types/adminExperiences';

export function useExperiences(){
 const [experiences,setExperiences]=useState<Experience[]>([]),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState<string|null>(null);
 const lock=useRef(false),generation=useRef(0);
 const refresh=useCallback(async()=>{
  const request=++generation.current;setLoading(true);setError(null);
  const r=await api.getLive<Experience[]>('/experiences');
  if(request!==generation.current)return;
  if('error' in r)setError(r.error);else setExperiences(r.data);
  setLoading(false);
 },[]);
 useEffect(()=>{void refresh();const invalidate=()=>{generation.current++;};return invalidate;},[refresh]);
 async function write<T>(operation:()=>Promise<ApiResponse<T>>):Promise<ApiResponse<T>>{
  if(lock.current)return {error:'Another change is saving.',status:409};
  lock.current=true;setBusy(true);
  try{const r=await operation();if('data' in r)await refresh();return r;}
  finally{lock.current=false;setBusy(false);}
 }
 return {experiences,loading,busy,error,refresh,
  save:(draft:Partial<ExperienceDraft>,key?:string)=>write(()=>key?api.put<Experience>('/experiences/'+encodeURIComponent(key),draft):api.post<Experience>('/experiences',draft)),
  reorder:(ids:string[])=>write(()=>api.post('/admin/experiences/reorder',{ids})),
  remove:(ids:string[])=>write(()=>api.post<ExperienceUndo>('/admin/experiences/delete',{ids})),
  restore:(token:string)=>write(()=>api.post('/admin/experiences/restore',{token})),
 };
}
