import { useCallback, useEffect, useRef, useState } from 'react';
import type { LearningRead, PlanSummary, StudyDetail } from '../types/publicLearning';
import type { PlanDetail } from '../utils/learningApi';
import { learningApi } from '../utils/learningApi';
import { getPublicSnapshot, SNAPSHOT_UPDATED } from '../utils/publicSnapshot';
import { completion } from '../utils/publicLearning';
import { loadLearningProjects } from '../utils/learningWorkspace';

class MissingLearning extends Error {}

export function useLearningRead<T>(read:()=>Promise<T>, subscribe=true) {
  const [state,setState]=useState<LearningRead<T>>({data:null,loading:true,error:null});
  const generation=useRef(0);
  const refresh=useCallback(async()=>{
    const seq=++generation.current;
    setState(old=>({...old,loading:true,error:null}));
    try{
      const data=await read();
      if(seq===generation.current) setState({data,loading:false,error:null});
    }catch(e){
      if(seq===generation.current) setState(old=>({...old,data:e instanceof MissingLearning?null:old.data,loading:false,error:e instanceof Error?e.message:'Unable to load learning data.'}));
    }
  },[read]);
  useEffect(()=>{
    void refresh();
    const onSnapshot=()=>void refresh();
    if(subscribe)window.addEventListener(SNAPSHOT_UPDATED,onSnapshot);
    const invalidate=()=>{generation.current++;};
    return ()=>{invalidate();window.removeEventListener(SNAPSHOT_UPDATED,onSnapshot);};
  },[refresh,subscribe]);
  return {...state,refresh,setData:(data:T)=>setState(old=>({...old,data}))};
}
export async function readPlan(id:string,admin=false):Promise<PlanDetail>{
  const result=await learningApi.getPlanById(id,admin);
  if('error' in result) throw result.status===404?new MissingLearning(result.error):Error(result.error);
  if(!result.data?.plan||!Array.isArray(result.data.tasks)||!Array.isArray(result.data.phases))throw Error('Invalid roadmap response.');
  return result.data;
}
export async function readSummaries():Promise<PlanSummary[]>{
  const snap=await getPublicSnapshot();
  if(snap) return snap.learning.plans.filter(p=>p.isPublic!==false).map(plan=>{
    const count=completion(snap.learning.tasks.filter(t=>t.planId===plan._id));
    return {plan,total:count.total,completed:count.completed};
  });
  const res=await learningApi.getAllPlans();
  if('error' in res)throw Error(res.error);
  // A missing detail must not hide the other roadmaps.
  const summaries=res.data.filter(p=>p.isPublic!==false).map(plan=>({plan,total:null,completed:null}) as PlanSummary);
  await loadLearningProjects(summaries.map(s=>s.plan),id=>learningApi.getPlanById(id),(id,state)=>{
    if(state.status==='success'){const s=summaries.find(x=>x.plan._id===id);if(s){const c=completion(state.detail.tasks);s.total=c.total;s.completed=c.completed;}}
  },()=>true);
  return summaries;
}
export async function readStudy(taskId:string,admin:boolean):Promise<StudyDetail>{
  // Visitors use the single already-cached public snapshot instead of N requests.
  if(!admin){
    const snap=await getPublicSnapshot();
    if(snap){
      const task=snap.learning.tasks.find(t=>t._id===taskId);
      const plan=task&&snap.learning.plans.find(p=>p._id===task.planId&&p.isPublic!==false);
      if(!task||!plan)throw new MissingLearning('Study topic not found.');
      return {task,detail:{plan,phases:snap.learning.phases.filter(p=>p.planId===plan._id),tasks:snap.learning.tasks.filter(t=>t.planId===plan._id)}};
    }
  }
  const plans=await learningApi.getAllPlans(admin);
  if('error' in plans)throw Error(plans.error);
  let match:StudyDetail|undefined;let failed=false;
  await loadLearningProjects(plans.data,id=>learningApi.getPlanById(id,admin),(_,state)=>{
    if(state.status==='error'){failed=true;return;}
    if(state.status==='success'){const task=state.detail.tasks.find(t=>t._id===taskId);if(task)match={task,detail:state.detail};}
  },()=>!match);
  if(match)return match;
  throw Error(failed?'Some roadmaps could not be loaded. Try again.':'Study topic not found.');
}
