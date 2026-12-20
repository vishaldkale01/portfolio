import { Link } from 'react-router-dom';
import type { LearningTask } from '../../../utils/learningApi';
import { duration, statusLabel } from '../../../utils/publicLearning';
import { issueGroup } from '../../../utils/learningWorkspace';
import { IssueStatus } from '../workspace/IssueStatus';

export const panel='rounded-xl border border-line bg-surface';
export const field='min-h-11 w-full min-w-0 rounded-lg border border-line-strong bg-canvas px-3 py-2 text-sm text-ink';
export function Status({status}:{status:LearningTask['status']}) {
  return <span className="inline-flex items-center gap-1.5 text-xs"><IssueStatus group={issueGroup(status)}/><span>{statusLabel(status)}</span></span>;
}
export function Progress({completed,total,label}:{completed:number;total:number;label:string}){
  const percent=total?Math.round(completed/total*100):0;
  return <div className="space-y-2"><div className="flex flex-wrap justify-between gap-1 text-xs text-ink-muted"><span>{completed} / {total} completed</span><span className="font-mono text-ink">{percent}%</span></div><div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} className="h-2 overflow-hidden rounded-full bg-surface-raised"><div className="h-full rounded-full bg-action" style={{width:percent+'%'}}/></div></div>;
}
export function TaskRow({task,active=false}:{task:LearningTask;active?:boolean}){
  return <Link to={'/task/'+task._id} aria-current={active?'page':undefined} className={'flex min-h-14 flex-wrap items-center gap-x-3 gap-y-1 border-b border-line px-3 py-3 last:border-0 hover:bg-surface-raised sm:px-4 '+(active?'bg-surface-raised':'')}><IssueStatus group={issueGroup(task.status)}/><span className="min-w-0 flex-1 break-words text-sm font-medium [overflow-wrap:anywhere]">{task.title}</span><span className="text-xs text-ink-muted">{statusLabel(task.status)}</span>{task.totalTimeSpent>0&&<span className="font-mono text-xs text-ink-muted">{duration(task.totalTimeSpent)}</span>}<span aria-hidden="true" className="text-action-text">›</span></Link>;
}
