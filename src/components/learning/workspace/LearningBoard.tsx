import {useState} from 'react';
import type {IssueGroup,LearningIssue} from '../../../types/learningWorkspace';
import {boardColumns,boardGroups,boardMove,groupLabels} from '../../../utils/learningWorkspace';
import {IssueStatus} from './IssueStatus';
import {Tag} from '../../ui/Tag';

type Props={issues:LearningIssue[];busy:boolean;onSelect:(issue:LearningIssue)=>void;onStatus:(issue:LearningIssue,group:IssueGroup)=>void;onNew:(group:IssueGroup)=>void;canCreate:boolean};
export function LearningBoard({issues,busy,onSelect,onStatus,onNew,canCreate}:Props){
  const [dragged,setDragged]=useState<string|null>(null);
  const [target,setTarget]=useState<IssueGroup|null>(null);
  const reset=()=>{setDragged(null);setTarget(null);};
  return <div className="min-w-0">
    <p className="mb-3 text-xs text-ink-muted">Drag issues between columns, or use the status menu on any card.</p>
    <div className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {boardColumns(issues).map(({group,issues:members})=><section key={group} aria-label={groupLabels[group]} className={'min-w-0 rounded-xl border bg-surface-raised p-3 '+(target===group?'border-action':'border-line')}
        onDragOver={e=>{if(dragged&&!busy){e.preventDefault();e.dataTransfer.dropEffect='move';setTarget(group);}}}
        onDragLeave={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node|null))setTarget(null);}}
        onDrop={e=>{e.preventDefault();const issue=dragged&&boardMove(issues,dragged,group);reset();if(issue&&!busy)onStatus(issue,group);}}>
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-semibold"><IssueStatus group={group} label/><span className="font-mono text-xs text-ink-muted">{members.length}</span></h2>
          <button type="button" disabled={!canCreate||busy} onClick={()=>onNew(group)} aria-label={'Add issue to '+groupLabels[group]} className="h-11 w-11 rounded-lg border border-line bg-surface text-lg disabled:opacity-50">+</button>
        </div>
        <ul className="space-y-2">
          {members.map(issue=><li key={issue.task._id} draggable={!busy} onDragStart={e=>{e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',issue.task._id);setDragged(issue.task._id);}} onDragEnd={reset} className={'min-w-0 rounded-lg border border-line bg-surface '+(dragged===issue.task._id?'opacity-60':'')}>
            <button type="button" onClick={()=>onSelect(issue)} className="block w-full min-w-0 px-3 pb-2 pt-3 text-left hover:bg-canvas">
              <span className="block font-mono text-[11px] text-ink-muted">{issue.reference}</span>
              <span className="mt-1 block break-words text-sm font-semibold">{issue.task.title}</span>
              <span className="mt-2 block break-words text-xs text-ink-muted">{issue.plan.title} · {issue.milestone}</span>
              <span className="mt-2 flex flex-wrap gap-1">{issue.task.priority&&<Tag tone={issue.task.priority==='high'?'warning':'neutral'}>{issue.task.priority}</Tag>}{issue.task.labels?.map(label=><Tag key={label}>{label}</Tag>)}</span>
              {!!issue.task.subtasks?.length&&<span className="mt-2 block text-xs text-ink-muted">{issue.task.subtasks.filter(item=>item.done).length}/{issue.task.subtasks.length} subtasks</span>}
            </button>
            <label className="block px-3 pb-3"><span className="sr-only">Status for {issue.task.title}</span><select disabled={busy} value={issue.group} onChange={e=>onStatus(issue,e.target.value as IssueGroup)} className="min-h-11 w-full rounded-lg border border-line bg-canvas px-2 text-xs">{boardGroups.map(item=><option key={item} value={item}>{groupLabels[item]}</option>)}</select></label>
          </li>)}
        </ul>
        {!members.length&&<p className="rounded-lg border border-dashed border-line p-4 text-center text-xs text-ink-muted">No issues</p>}
      </section>)}
    </div>
  </div>;
}
