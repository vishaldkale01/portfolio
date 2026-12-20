export type AdminSection = 'overview'|'skills'|'projects'|'project-types'|'experiences'|'contacts'|'settings'|'learning'|'revisions';
export type AdminIconName = 'overview'|'skills'|'projects'|'tag'|'experience'|'inbox'|'learning'|'settings'|'search'|'plus'|'chevron'|'sun'|'moon'|'external'|'logout'|'collapse'|'menu'|'close'|'publish'|'clock'|'check';
export interface AdminDestination {
  id: AdminSection;
  label: string;
  icon: AdminIconName;
  group: string;
}
export interface AdminOverview {
  counts: {skills:number;projects:number;projectTypes:number;experiences:number;pendingReplies:number;unreadMessages?:number};
  recentContent: {id:string;collection:'skills'|'projects'|'experiences';title:string;createdAt:string|null;updatedAt:string|null}[];
}
export interface AdminCommand {
  id: string;
  label: string;
  description?: string;
  icon: AdminIconName;
  run: () => void;
}
