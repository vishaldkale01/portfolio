import {useCallback,useEffect,useRef,useState} from 'react';
import type {ResourceState} from '../types';
import type {LearningPlan,PlanDetail,LearningTask} from '../utils/learningApi';
import type {LearningProjectStates} from '../types/learningWorkspace';
import {api} from '../utils/api';
import {loadLearningProjects} from '../utils/learningWorkspace';

export function useLearningWorkspace(){
  const [list,setList]=useState<ResourceState<LearningPlan[]>>({status:'loading'});
  const [projects,setProjects]=useState<LearningProjectStates>({});
  const generation=useRef(0);
  const refresh=useCallback(async()=>{
    const request=++generation.current;
    const current=()=>generation.current===request;
    setList({status:'loading'});setProjects({});
    const response=await api.getLive<LearningPlan[]>('/learning/plans?includeHidden=true');
    if(!current())return;
    if('error' in response){setList({status:'error',error:response.error});return;}
    if(!Array.isArray(response.data)){setList({status:'error',error:'Invalid learning project list'});return;}
    const plans=response.data;
    setProjects(Object.fromEntries(plans.map(plan=>[plan._id,{status:'loading'}])));
    setList({status:'success',data:plans});
    await loadLearningProjects(plans,id=>api.getLive<PlanDetail>('/learning/plans/'+encodeURIComponent(id)+'?includeHidden=true'),(id,state)=>setProjects(old=>({...old,[id]:state})),current);
  },[]);
  useEffect(()=>{void refresh();const invalidate=()=>{generation.current++;};return invalidate;},[refresh]);
  const acceptTask=useCallback((task:LearningTask)=>{
    setProjects(old=>{
      const current=old[task.planId];
      if(current?.status!=='success')return old;
      const exists=current.detail.tasks.some(item=>item._id===task._id);
      return {...old,[task.planId]:{status:'success',detail:{...current.detail,tasks:exists?current.detail.tasks.map(item=>item._id===task._id?task:item):[...current.detail.tasks,task]}}};
    });
  },[]);
  return {list,projects,refresh,acceptTask};
}
