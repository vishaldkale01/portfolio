import {useCallback,useEffect,useRef,useState} from 'react';
import {api} from '../utils/api';
import type {AdminSkill,SkillDraft,SkillUndo} from '../types/adminSkills';
import type {ApiResponse} from '../types';

export function useSkills(){
  const [skills,setSkills]=useState<AdminSkill[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState<string|null>(null);
  const [busy,setBusy]=useState(false);
  const lock=useRef(false),generation=useRef(0);
  const refresh=useCallback(async()=>{
    const current=++generation.current;
    setLoading(true);setError(null);
    const res=await api.getLive<AdminSkill[]>('/skills');
    if(current!==generation.current)return;
    if('error' in res)setError(res.error);
    else setSkills(res.data);
    setLoading(false);
  },[]);
  useEffect(()=>{void refresh();const invalidate=()=>{generation.current++;};return invalidate;},[refresh]);
  async function write<T>(operation:()=>Promise<ApiResponse<T>>):Promise<ApiResponse<T>>{
    if(lock.current)return {error:'Another change is saving.',status:409};
    lock.current=true;setBusy(true);
    try{const result=await operation();await refresh();return result;}
    finally{lock.current=false;setBusy(false);}
  }
  return {skills,loading,error,busy,refresh,
    save:(draft:SkillDraft,key?:string)=>write(()=>key?api.put<AdminSkill>('/skills/'+encodeURIComponent(key),draft):api.post<AdminSkill>('/skills',draft)),
    reorder:(category:string,ids:string[])=>write(()=>api.post('/admin/skills/reorder',{category,ids})),
    remove:(ids:string[])=>write(()=>api.post<SkillUndo>('/admin/skills/delete',{ids})),
    restore:(token:string)=>write(()=>api.post<{count:number}>('/admin/skills/restore',{token})),
  };
}
