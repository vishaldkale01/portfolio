import type {IssueGroup} from '../../../types/learningWorkspace';
import {groupLabels} from '../../../utils/learningWorkspace';

const tones:Record<IssueGroup,string>={'in-progress':'text-action-text',done:'text-status-success',todo:'text-ink-muted',backlog:'text-ink-muted'};
export function IssueStatus({group,label=false}:{group:IssueGroup;label?:boolean}){
  return <span className={'inline-flex shrink-0 items-center gap-2 '+tones[group]}>
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-5 w-5 shrink-0" stroke="currentColor" strokeWidth="1.6">
      <circle cx="10" cy="10" r="7.5" strokeDasharray={group==='backlog'?'2 2':undefined}/>
      {group==='done'&&<path strokeLinecap="round" strokeLinejoin="round" d="m6.5 10 2.5 2.5 4.5-4.8"/>}
      {group==='in-progress'&&<path fill="currentColor" stroke="none" d="M10 3a7 7 0 0 1 0 14z"/>}
    </svg>
    {label&&<span className="text-sm font-medium">{groupLabels[group]}</span>}
  </span>;
}
