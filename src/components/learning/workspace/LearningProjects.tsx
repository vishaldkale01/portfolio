import type {LearningPlan} from '../../../utils/learningApi';
import type {LearningIssue,LearningProjectStates} from '../../../types/learningWorkspace';
import {issueCounts} from '../../../utils/learningWorkspace';
import {Tag} from '../../ui/Tag';
import {Icon} from '../../admin/ui/Icon';

export function LearningProjects({plans,states,issues,onOpen}:{plans:LearningPlan[];states:LearningProjectStates;issues:LearningIssue[];onOpen:(id:string)=>void}){
  return <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
    {plans.map(plan=>{
      const state=states[plan._id];
      const counts=issueCounts(issues.filter(issue=>issue.plan._id===plan._id));
      return <button key={plan._id} type="button" onClick={()=>onOpen(plan._id)} className="min-w-0 rounded-xl border border-line bg-surface p-4 text-left hover:border-action">
        <div className="flex items-start gap-3"><div className="rounded-lg bg-surface-raised p-2 text-action-text"><Icon name="projects"/></div><div className="min-w-0 flex-1"><h2 className="break-words font-semibold">{plan.title}</h2><div className="mt-2 flex flex-wrap gap-1"><Tag>{plan.status}</Tag>{plan.isPublic===false&&<Tag>Private</Tag>}</div></div><Icon name="chevron" className="h-4 w-4 text-ink-muted"/></div>
        {state?.status==='success'?<div className="mt-5 space-y-2"><div className="flex justify-between gap-2 text-xs text-ink-muted"><span>{counts.done} of {counts.total} done</span><span className="font-mono">{counts.percentage}%</span></div><div role="progressbar" aria-label={plan.title+' completion'} aria-valuenow={counts.percentage} aria-valuemin={0} aria-valuemax={100} className="h-1.5 overflow-hidden rounded-full bg-surface-raised"><div className="h-full rounded-full bg-action" style={{width:counts.percentage+'%'}}/></div></div>:<p className="mt-5 text-sm text-ink-muted">{state?.status==='error'?'Issue count unavailable':'Loading issues…'}</p>}
      </button>;
    })}
  </div>;
}
