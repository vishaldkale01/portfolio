import type {LearningIssue,LearningProjectState} from '../../../types/learningWorkspace';
import type {LearningPlan} from '../../../utils/learningApi';
import {issueCounts,plainLearningText} from '../../../utils/learningWorkspace';
import {Tag} from '../../ui/Tag';
export function LearningProjectDetail({plan,state,issues,onBack}:{plan:LearningPlan;state?:LearningProjectState;issues:LearningIssue[];onBack:()=>void}){
 const counts=issueCounts(issues);
 return <section className="rounded-xl border border-line bg-surface p-4">
  <button type="button" onClick={onBack} className="mb-2 min-h-11 text-sm font-semibold text-action-text">← All projects</button>
  <div className="flex flex-wrap items-center gap-2"><h2 className="min-w-0 break-words text-xl font-semibold">{plan.title}</h2><Tag>{plan.status}</Tag>{plan.isPublic===false&&<Tag>Private</Tag>}</div>
  {plan.description&&<p className="mt-2 break-words text-sm text-ink-muted">{plainLearningText(plan.description)}</p>}
  {state?.status==='success'&&<div className="mt-4 max-w-xl"><div className="flex flex-wrap justify-between gap-2 text-sm"><span>{counts.done} of {counts.total} issues completed</span><span className="font-mono">{counts.percentage}%</span></div><div role="progressbar" aria-label="Project completion" aria-valuenow={counts.percentage} aria-valuemin={0} aria-valuemax={100} className="mt-2 h-2 rounded-full bg-surface-raised"><div className="h-full rounded-full bg-action" style={{width:counts.percentage+'%'}}/></div><p className="mt-2 text-xs text-ink-muted">{state.detail.phases.length} milestones · {counts['in-progress']} in progress</p></div>}
  {state?.status==='loading'&&<p role="status" className="mt-3 text-sm text-ink-muted">Loading project details…</p>}
  {state?.status==='error'&&<p role="alert" className="mt-3 text-sm text-status-danger">Project details unavailable.</p>}
 </section>;
}
