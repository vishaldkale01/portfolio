import type {ApiResponse} from '../types';
import type {LearningPlan,LearningTask,PlanDetail} from './learningApi';
import type {IssueGroup,LearningFilters,LearningIssue,LearningProjectStates,LearningView} from '../types/learningWorkspace';

export const issueGroups:readonly IssueGroup[]=['in-progress','todo','backlog','done'];
export const groupLabels:Record<IssueGroup,string>={backlog:'Backlog',todo:'Todo','in-progress':'In progress',done:'Done'};
export function issueGroup(status:LearningTask['status']):IssueGroup {
  switch(status){
    case 'completed':return 'done';
    case 'in-progress':case 'learning':case 'practiced':case 'revised':return 'in-progress';
    case 'not-started':return 'todo';
    default:return 'backlog';
  }
}
export function learningView(value:string|null):LearningView {
  return value==='board'||value==='projects'||value==='backlog'||value==='archive'?value:'issues';
}
export function issueReference(id:string){return 'LRN-'+id.slice(-8).toUpperCase();}
export function plainLearningText(value?:string){
  return (value??'').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,' ').replace(/<[^>]*>/g,' ').replace(/&nbsp;/gi,' ').replace(/\s+/g,' ').trim();
}
export function learningIssues(plans:LearningPlan[],states:LearningProjectStates):LearningIssue[]{
  return plans.flatMap(plan=>{
    const state=states[plan._id];
    if(state?.status!=='success')return [];
    const phases=new Map(state.detail.phases.map(phase=>[phase._id,phase.title]));
    return state.detail.tasks.map(task=>({task,plan,milestone:phases.get(task.phaseId??'')??'No milestone',group:issueGroup(task.status),reference:issueReference(task._id)}));
  });
}
export function filterIssues(issues:LearningIssue[],filters:LearningFilters){
  const query=filters.query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
  return issues.filter(issue=>{
    const archived=issue.plan.status==='archived';
    if(filters.view==='archive'?!archived:archived)return false;
    if(filters.view==='backlog'&&issue.group!=='backlog')return false;
    if(filters.projectId&&issue.plan._id!==filters.projectId)return false;
    if(filters.milestoneId&&(issue.task.phaseId??'')!== (filters.milestoneId==='unassigned'?'':filters.milestoneId))return false;
    if(filters.label&&!(issue.task.labels??[]).includes(filters.label))return false;
    if(filters.group!=='all'&&issue.group!==filters.group)return false;
    if(filters.priority!=='all'&&(issue.task.priority??'unset')!==filters.priority)return false;
    const text=[issue.task.title,issue.reference,issue.task._id,issue.plan.title,issue.milestone,...(issue.task.labels??[])].join(' ').toLocaleLowerCase();
    return query.every(word=>text.includes(word));
  });
}
export function issueCounts(issues:LearningIssue[]){
  const counts:Record<IssueGroup,number>={backlog:0,todo:0,'in-progress':0,done:0};
  for(const issue of issues)counts[issue.group]++;
  return {...counts,total:issues.length,percentage:issues.length?Math.round(counts.done/issues.length*100):0};
}
// Each plan becomes independently usable; cap parallel requests and stop queued
// work if a newer load/unmount invalidates this request.
export async function loadLearningProjects(plans:LearningPlan[],load:(id:string)=>Promise<ApiResponse<PlanDetail>>,report:(id:string,state:LearningProjectStates[string])=>void,current:()=>boolean,parallel=3){
  let cursor=0;
  const worker=async()=>{
    while(current()&&cursor<plans.length){
      const plan=plans[cursor++];
      let result:LearningProjectStates[string];
      try{
        const response=await load(plan._id);
        if('error' in response)result={status:'error',error:response.error};
        else if(response.data?.plan?._id!==plan._id||!Array.isArray(response.data.phases)||!Array.isArray(response.data.tasks))result={status:'error',error:'Invalid project response'};
        else result={status:'success',detail:response.data};
      }catch{result={status:'error',error:'Project request failed'};}
      if(current())report(plan._id,result);
    }
  };
  await Promise.all(Array.from({length:Math.min(plans.length,Math.max(1,parallel))},worker));
}

export function groupStatus(group:IssueGroup):LearningTask['status'] {
  return ({backlog:'pending',todo:'not-started','in-progress':'in-progress',done:'completed'} as const)[group];
}

export const boardGroups:readonly IssueGroup[]=['backlog','todo','in-progress','done'];
export function boardColumns(issues:LearningIssue[]){
  return boardGroups.map(group=>({group,issues:issues.filter(issue=>issue.group===group&&issue.plan.status!=='archived')}));
}
export function boardMove(issues:LearningIssue[],id:string,group:IssueGroup){
  return issues.find(issue=>issue.task._id===id&&issue.group!==group&&issue.plan.status!=='archived');
}
