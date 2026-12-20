import type {LearningTask,LearningPlan} from '../utils/learningApi';
export type PhaseImportTask = Partial<LearningTask> & {
  title: string;
};

export type PhaseImportPayload = {
  title: string;
  description?: string;
  tasks: PhaseImportTask[];
};

export type PlanImportPayload = {
  title: string;
  description?: string;
  goals?: string[];
  status: LearningPlan['status'];
  targetEndDate?: string;
  phases: Array<PhaseImportPayload & { order: number }>;
};

