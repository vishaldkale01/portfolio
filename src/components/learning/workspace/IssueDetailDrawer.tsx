import {Link} from 'react-router-dom';
import type {LearningIssue} from '../../../types/learningWorkspace';
import {plainLearningText} from '../../../utils/learningWorkspace';
import {Drawer} from '../../admin/ui/Drawer';
import {Tag} from '../../ui/Tag';
import {IssueStatus} from './IssueStatus';

export function IssueDetailDrawer({issue,onClose,onEdit}:{issue:LearningIssue|null;onClose:()=>void;onEdit:()=>void}){
  return <Drawer title={issue?.reference??'Issue'} open={!!issue} onClose={onClose}>
    {issue&&<div className="min-w-0 space-y-5">
      <h3 className="break-words text-2xl font-semibold">{issue.task.title}</h3>
      <div className="flex flex-wrap items-center gap-2"><IssueStatus group={issue.group} label/>{issue.task.priority&&<Tag tone={issue.task.priority==='high'?'warning':'neutral'}>{issue.task.priority} priority</Tag>}<Tag>{issue.plan.isPublic===false?'Private project':'Public project'}</Tag></div>
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 rounded-lg border border-line p-3 text-sm">
        <dt className="text-ink-muted">Project</dt><dd className="break-words">{issue.plan.title}</dd>
        <dt className="text-ink-muted">Milestone</dt><dd className="break-words">{issue.milestone}</dd>
        <dt className="text-ink-muted">Original status</dt><dd className="break-words">{issue.task.status}</dd>
        {issue.task.dueDate&&<><dt className="text-ink-muted">Due date</dt><dd>{issue.task.dueDate.slice(0,10)}</dd></>}
      </dl>
      <section><h4 className="mb-2 font-semibold">Description</h4><p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-ink-muted">{plainLearningText(issue.task.description)||'No description yet.'}</p></section>
      <section><h4 className="mb-2 font-semibold">Existing learning materials</h4><p className="text-sm text-ink-muted">{issue.task.lessonSections?.length??0} lessons · {issue.task.exercises?.length??(issue.task.exercise?1:0)} exercises · {issue.task.resources?.length??0} resources · {issue.task.notes?.length??0} notes</p><p className="mt-2 text-xs text-ink-muted">Full materials and editing remain in the original learning manager during this phase.</p></section>
      {(issue.task.labels??[]).length>0&&<section><h4 className="mb-2 font-semibold">Labels</h4><div className="flex flex-wrap gap-1">{issue.task.labels?.map(label=><Tag key={label}>{label}</Tag>)}</div></section>}
      {(issue.task.subtasks??[]).length>0&&<section><h4 className="mb-2 font-semibold">Subtasks</h4><ul className="space-y-1">{issue.task.subtasks?.map(item=><li key={item.id} className="break-words text-sm">{item.done?'✓':'○'} {item.title}</li>)}</ul></section>}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={onEdit} className="button-primary rounded-lg px-4">Edit issue</button>
        <Link className="button-primary inline-flex min-h-11 items-center rounded-lg px-4 text-sm font-semibold" to="/admin/learning?view=legacy">Open learning manager</Link>
        {issue.plan.isPublic!==false&&<Link className="button-secondary inline-flex min-h-11 items-center rounded-lg px-4 text-sm font-semibold" to={'/task/'+encodeURIComponent(issue.task._id)}>Open study page</Link>}
      </div>
    </div>}
  </Drawer>;
}
