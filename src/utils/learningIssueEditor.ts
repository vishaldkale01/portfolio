import type {IssueDraft,IssueGroup,IssueWrite,LearningIssue} from '../types/learningWorkspace';
import {groupStatus,plainLearningText} from './learningWorkspace';

export function issueDraft(issue?:LearningIssue,planId='',group:IssueGroup='todo'):IssueDraft {
 const task=issue?.task;
 return {title:task?.title??'',description:plainLearningText(task?.description),planId:task?.planId??planId,phaseId:task?.phaseId??'',group:issue?.group??group,priority:task?.priority??'medium',dueDate:task?.dueDate?.slice(0,10)??'',labels:(task?.labels??[]).join(', '),subtasks:(task?.subtasks??[]).map(item=>({...item}))};
}
export function issuePayload(draft:IssueDraft,initial:IssueDraft,issue?:LearningIssue):IssueWrite {
 const patch:IssueWrite={};
 const changed=<K extends keyof IssueDraft>(key:K)=>!issue||JSON.stringify(draft[key])!==JSON.stringify(initial[key]);
 if(changed('title'))patch.title=draft.title.trim();
 if(changed('description'))patch.description=draft.description.trim();
 if(!issue)patch.planId=draft.planId;
 if(changed('phaseId'))patch.phaseId=draft.phaseId||null;
 if(changed('group'))patch.status=groupStatus(draft.group);
 if(changed('priority'))patch.priority=draft.priority;
 if(changed('dueDate'))patch.dueDate=draft.dueDate||null;
 if(changed('labels'))patch.labels=[...new Map(draft.labels.split(',').map(s=>s.trim()).filter(Boolean).map(s=>[s.toLowerCase(),s])).values()];
 if(changed('subtasks'))patch.subtasks=draft.subtasks.map(item=>({...item,title:item.title.trim()}));
 return patch;
}
export function issueDraftError(draft:IssueDraft):string|null {
 if(!draft.title.trim()||draft.title.trim().length>1000)return 'Enter an issue title (up to 1,000 characters).';
 if(!draft.planId)return 'Select a project.';
 const labels=draft.labels.split(',').map(s=>s.trim()).filter(Boolean);
 if(labels.length>20||labels.some(s=>s.length>40))return 'Use up to 20 labels of 40 characters each.';
 if(draft.subtasks.length>50||draft.subtasks.some(s=>!s.title.trim()||s.title.trim().length>300))return 'Use up to 50 non-empty subtasks of 300 characters each.';
 return null;
}
