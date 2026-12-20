export interface ExperienceDraft {
 company:string;
 role:string;
 description:string;
 startDate:string;
 endDate:string|null;
 isCurrentRole:boolean;
 responsibilities:string[];
 technologies:string[];
}
export interface ExperienceUndo {token:string;expiresAt:string;count:number}
export type ExperienceSort='manual'|'newest'|'oldest'|'company';
export type ExperienceFilter='all'|'current'|'past';
