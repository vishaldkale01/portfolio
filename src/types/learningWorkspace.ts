import type {LearningPlan,LearningTask,PlanDetail} from '../utils/learningApi';

export type IssueGroup='backlog'|'todo'|'in-progress'|'done';
export type LearningView='issues'|'board'|'projects'|'backlog'|'archive';
export type LearningProjectState={status:'loading'}|{status:'success';detail:PlanDetail}|{status:'error';error:string};
export type LearningProjectStates=Record<string,LearningProjectState>;
export interface LearningIssue {
  task:LearningTask;
  plan:LearningPlan;
  milestone:string;
  group:IssueGroup;
  reference:string;
}
export interface LearningFilters {
  view:LearningView;
  query:string;
  projectId:string;
  milestoneId?:string;
  label?:string;
  priority:'all'|'high'|'medium'|'low'|'unset';
  group:'all'|IssueGroup;
}

export interface LearningSubtask { id:string; title:string; done:boolean }
export interface IssueDraft {
  title:string; description:string; planId:string; phaseId:string;
  group:IssueGroup; priority:'low'|'medium'|'high'; dueDate:string;
  labels:string; subtasks:LearningSubtask[];
}
export type IssueWrite=Omit<Partial<LearningTask>,'phaseId'|'dueDate'> & {phaseId?:string|null;dueDate?:string|null};

export type IssueDetailSection='overview'|'materials'|'notes'|'discussion';
