import {useCallback,useEffect,useRef,useState} from 'react';
import {api} from '../utils/api';
import type {ApiResponse,Project} from '../types';
import type {ProjectTaxonomy,ProjectUndo} from '../types/adminProjects';

export function useProjects(){
  const [projects,setProjects]=useState<Project[]>([]),[types,setTypes]=useState<ProjectTaxonomy[]>([]);
  const [loading,setLoading]=useState(true),[error,setError]=useState<string|null>(null),[busy,setBusy]=useState(false);
  const lock=useRef(false),generation=useRef(0);
  const refresh=useCallback(async()=>{
    const request=++generation.current;setLoading(true);setError(null);
    const [p,t]=await Promise.all([api.getLive<Project[]>('/projects'),api.getLive<ProjectTaxonomy[]>('/admin/project-types')]);
    if(request!==generation.current)return;
    if('error' in p)setError(p.error);else setProjects(p.data);
    if('error' in t)setError(t.error);else setTypes(t.data);
    setLoading(false);
  },[]);
  useEffect(()=>{void refresh();const invalidate=()=>{generation.current++;};return invalidate;},[refresh]);
  async function write<T>(operation:()=>Promise<ApiResponse<T>>):Promise<ApiResponse<T>>{
    if(lock.current)return {error:'Another change is saving.',status:409};
    lock.current=true;setBusy(true);
    try{const result=await operation();if('data' in result)await refresh();return result;}
    finally{lock.current=false;setBusy(false);}
  }
  return {projects,types,loading,error,busy,refresh,
    save:(draft:object,id?:string)=>write(()=>id?api.put<Project>('/projects/'+encodeURIComponent(id),draft):api.post<Project>('/projects',draft)),
    remove:(ids:string[])=>write(()=>api.post<ProjectUndo>('/admin/projects/delete',{ids})),
    restore:(token:string)=>write(()=>api.post('/admin/projects/restore',{token})),
    saveType:(draft:{key:string;label:string},id?:string)=>write(()=>id?api.put<ProjectTaxonomy>('/admin/project-types/'+encodeURIComponent(id),draft):api.post<ProjectTaxonomy>('/admin/project-types',draft)),
    removeType:(id:string)=>write(()=>api.delete('/admin/project-types/'+encodeURIComponent(id))),
  };
}
