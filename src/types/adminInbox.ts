import type {ContactMessage} from './index';
export type InboxFilter = 'inbox'|'unread'|'pending'|'replied'|'archived';
export type InboxSort = 'newest'|'oldest';
export type InboxMessage = ContactMessage & {name:string;email:string};
export type InboxStatePatch = {read?:boolean;archived?:boolean};
export type InboxUndo = {token:string;expiresAt:string;count:number;message:string};
