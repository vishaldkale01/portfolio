import {useState} from 'react';
import type {LearningIssue,IssueGroup} from '../../../types/learningWorkspace';
import {groupLabels,issueGroups} from '../../../utils/learningWorkspace';
import {Icon} from '../../admin/ui/Icon';
import {IssueStatus} from './IssueStatus';
import {Tag} from '../../ui/Tag';

export function IssueList({issues,onSelect,onStatus,busy}:{issues:LearningIssue[];onSelect:(issue:LearningIssue)=>void;onStatus:(issue:LearningIssue,group:IssueGroup)=>void;busy:boolean}){
  const [collapsed,setCollapsed]=useState<string[]>([]);
  return <div className="overflow-hidden rounded-xl border border-line bg-surface">
    {issueGroups.map(group=>{
      const members=issues.filter(issue=>issue.group===group);
      if(!members.length)return null;
      const expanded=!collapsed.includes(group);
      return <section key={group} aria-label={groupLabels[group]} className="border-b border-line last:border-b-0">
        <h2><button type="button" aria-expanded={expanded} aria-controls={'learning-group-'+group} onClick={()=>setCollapsed(old=>expanded?[...old,group]:old.filter(x=>x!==group))} className="flex min-h-11 w-full items-center gap-2 bg-surface-raised px-3 py-2 text-left">
          <Icon name="chevron" className={'h-4 w-4 motion-safe:transition-transform '+(expanded?'rotate-90':'')}/><IssueStatus group={group} label/><span className="rounded bg-canvas px-2 py-0.5 font-mono text-xs text-ink-muted">{members.length}</span>
        </button></h2>
        <ul hidden={!expanded} id={'learning-group-'+group} className="divide-y divide-line">
          {members.map(issue=><li key={issue.task._id} className="flex min-w-0 flex-wrap items-center sm:flex-nowrap">
            <button type="button" onClick={()=>onSelect(issue)} className="group grid min-h-[58px] min-w-0 flex-1 grid-cols-[1.25rem_minmax(0,1fr)] items-center gap-x-2 gap-y-1 px-3 py-3 text-left hover:bg-surface-raised sm:grid-cols-[1.25rem_minmax(0,1fr)_minmax(100px,170px)_88px]">
              <IssueStatus group={issue.group}/>
              <span className="min-w-0"><span className="block font-mono text-[11px] text-ink-muted">{issue.reference}</span><span className="block break-words text-sm font-semibold">{issue.task.title}</span>{(issue.task.labels??[]).length>0&&<span className="block break-words text-xs text-ink-muted">{issue.task.labels?.join(' · ')}</span>}</span>
              <span className="col-start-2 min-w-0 break-words text-xs text-ink-muted sm:col-start-auto"><span className="block">{issue.plan.title}</span><span className="block">{issue.milestone}</span></span>
              <span className="col-start-2 sm:col-start-auto sm:justify-self-end">{issue.task.priority?<Tag tone={issue.task.priority==='high'?'warning':'neutral'}>{issue.task.priority}</Tag>:<span className="text-xs text-ink-muted">No priority</span>}</span>
            </button>
            <select aria-label={'Status for '+issue.task.title} className="m-2 min-h-11 max-w-[116px] rounded-lg border border-line bg-canvas px-2 text-xs" value={issue.group} disabled={busy} onChange={e=>onStatus(issue,e.target.value as IssueGroup)}>{issueGroups.map(item=><option key={item} value={item}>{groupLabels[item]}</option>)}</select>
          </li>)}
        </ul>
      </section>;
    })}
  </div>;
}
