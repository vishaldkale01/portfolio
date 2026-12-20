export type RevisionCollection='projects'|'projecttypes'|'experiences'|'skills'|'settings';
export interface RevisionSummary {revision:number;captured_at:string;published_at:string;source_revision:number|null;record_count:number}
export interface RestoreAudit {revision:number;source_revision:number;previous_revision:number;restored_at:string}
export interface RevisionRecord {collection:RevisionCollection;id:string;title:string;status:'remove'|'restore'|'update'|'unchanged';fields:string[];historical:Record<string,unknown>|null;current:Record<string,unknown>|null}
export interface RevisionDetail {revision:number;published_at:string;current_revision:number;published_revision:number;records:RevisionRecord[]}
export interface RevisionPage {items:RevisionSummary[];nextBefore:number|null;restores:RestoreAudit[]}
