import type {Contact} from '../types';
import type {InboxFilter,InboxMessage,InboxSort} from '../types/adminInbox';

export const isUnread=(message:InboxMessage)=>message.readAt===undefined?message.status==='pending':!message.readAt;
export function flattenContacts(contacts:Contact[]):InboxMessage[]{
 return contacts.flatMap(contact=>contact.messages.map(message=>({...message,name:contact.name,email:contact.email})));
}
export function filterInbox(messages:InboxMessage[],query:string,filter:InboxFilter,sort:InboxSort){
 const term=query.trim().toLowerCase();
 return messages.filter(m=>{
  if(filter==='archived'?!m.archivedAt:!!m.archivedAt)return false;
  if(filter==='unread'&&!isUnread(m)||filter==='pending'&&m.status!=='pending'||filter==='replied'&&m.status!=='replied')return false;
  return !term||[m.name,m.email,m.message,m.reply??''].some(value=>value.toLowerCase().includes(term));
 }).sort((a,b)=>(sort==='newest'?-1:1)*(Date.parse(a.createdAt)-Date.parse(b.createdAt))||a._id.localeCompare(b._id));
}
export function inboxDate(value:string){
 const date=new Date(value);
 return Number.isNaN(date.getTime())?'Date unavailable':new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short'}).format(date);
}
