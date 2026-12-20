import type {InboxMessage} from '../../../types/adminInbox';
import {inboxDate,isUnread} from '../../../utils/adminInbox';
import {Tag} from '../../ui/Tag';
export function InboxList({items,selected,busy,onSelect}:{items:InboxMessage[];selected:string|null;busy:boolean;onSelect:(id:string)=>void}){
 return <ul aria-label="Messages" className="divide-y divide-line">
  {items.map(m=><li key={m._id}><button type="button" aria-current={selected===m._id?'true':undefined} disabled={busy} onClick={()=>onSelect(m._id)} className={`w-full min-w-0 border-l-2 p-4 text-left hover:bg-surface-raised ${selected===m._id?'border-action bg-action/10':'border-transparent'}`}>
   <div className="flex items-center gap-2"><span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${isUnread(m)?'bg-action':'bg-line-strong'}`}/><span className={`min-w-0 flex-1 truncate text-sm ${isUnread(m)?'font-bold':'font-medium'}`}>{m.name}</span><Tag tone={m.status==='pending'?'warning':'success'}>{m.status==='pending'?'Pending':'Replied'}</Tag></div>
   <p className="mt-1 truncate text-xs text-ink-muted">{m.email}</p>
   <p className="mt-2 line-clamp-2 break-words text-sm">{m.message}</p>
   <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-ink-muted"><span>{inboxDate(m.createdAt)}</span>{isUnread(m)&&<span className="text-action-text">Unread</span>}{m.archivedAt&&<span>Archived</span>}</div>
  </button></li>)}
 </ul>;
}
