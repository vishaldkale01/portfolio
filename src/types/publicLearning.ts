import type { LearningPlan, LearningTask, Phase, PlanDetail } from '../utils/learningApi';

export type StudyTab = 'lesson' | 'practice' | 'discussion';
export type TaskFilter = 'all' | 'open' | 'completed';
export type LearningRead<T> = { data: T | null; loading: boolean; error: string | null };
export type PlanSummary = { plan: LearningPlan; total: number | null; completed: number | null };
export type PhaseGroup = { phase: Phase | null; tasks: LearningTask[] };
export type StudyDetail = { detail: PlanDetail; task: LearningTask };
export type DailyLogDraft = {
  lessonSummary: string; practiceSummary: string; projectConnection: string;
  doubts: string; notes: string; confidenceScore: string;
};
