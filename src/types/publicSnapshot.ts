import type { Project, Experience, Skill, Settings } from './index';
import type { LearningPlan, Phase, LearningTask } from '../utils/learningApi';
export interface PublicSnapshot {
 schemaVersion: 1;
 revision: number;
 generatedAt: string;
 settings: Omit<Settings,'contactPage'> | null;
 projects: Project[];
 experience: Experience[];
 skills: Skill[];
 learning: { plans: LearningPlan[]; phases: Phase[]; tasks: LearningTask[]; progress: {planId:string;totalTasks:number;completedTasks:number;percentage:number}[] };
}
export interface PublicationStatus { revision:number; published_revision:number; published_at:string|null; last_error:string|null }
