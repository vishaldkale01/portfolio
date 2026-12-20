import {useCallback,useEffect,useRef,useState} from 'react';
import type {ResourceState} from '../types';
import type {AdminOverview} from '../types/admin';
import {api} from '../utils/api';

export function useAdminOverview() {
  const [state,setState]=useState<ResourceState<AdminOverview>>({status:'loading'});
  const generation=useRef(0);
  const alive=useRef(false);
  const refresh=useCallback(async()=>{
    const current=++generation.current;
    setState(previous=>previous.status==='success'?previous:{status:'loading'});
    const result=await api.getLive<AdminOverview>('/admin/overview');
    if(!alive.current||current!==generation.current)return;
    setState('data' in result?{status:'success',data:result.data}:{status:'error',error:result.error});
  },[]);
  useEffect(()=>{
    alive.current=true;
    void refresh();
    const update=()=>void refresh();
    window.addEventListener('portfolio:saved',update);
    window.addEventListener('focus',update);
    return ()=>{alive.current=false;window.removeEventListener('portfolio:saved',update);window.removeEventListener('focus',update);};
  },[refresh]);
  return {state,refresh};
}
