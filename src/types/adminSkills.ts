import type {Skill} from './index';
export type AdminSkill = Skill & {_id:string};
export type SkillDraft = Pick<Skill,'name'|'category'|'proficiency'>;
export type SkillSort = 'manual'|'name'|'proficiency';
export interface SkillUndo {token:string;expiresAt:string;count:number}
