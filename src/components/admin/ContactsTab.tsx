import {useEffect,useMemo,useRef,useState} from 'react';
import type {InboxFilter,InboxSort,InboxStatePatch,InboxUndo} from '../../types/adminInbox';
import {filterInbox,flattenContacts,isUnread} from '../../utils/adminInbox';
import {useContacts} from '../../hooks/useContacts';
import {Button} from '../Button';
import {State} from '../ui/State';
import {Toast} from '../ui/Toast';
import {ConfirmDialog} from './ui/ConfirmDialog';
import {InboxList} from './inbox/InboxList';
import {InboxDetail} from './inbox/InboxDetail';

export function ContactsTab(){
 const data=useContacts(),busy=data.submitLoading;
 const [query,setQuery]=useState(''),[filter,setFilter]=useState<InboxFilter>('inbox'),[sort,setSort]=useState<InboxSort>('newest');
 const [selected,setSelected]=useState<string|null>(null),[drafts,setDrafts]=useState<Record<string,string>>({}),[confirm,setConfirm]=useState<string|null>(null);
 const [notice,setNotice]=useState<{text:string;error?:boolean}|null>(null),[undo,setUndo]=useState<InboxUndo|null>(null);
 const listHeading=useRef<HTMLHeadingElement>(null);
 const messages=useMemo(()=>flattenContacts(data.contacts),[data.contacts]);
 const visible=filterInbox(messages,query,filter,sort),current=messages.find(m=>m._id===selected);
 const unread=messages.filter(m=>!m.archivedAt&&isUnread(m)).length;
 const hasDraft=Object.values(drafts).some(v=>v.trim());
 useEffect(()=>{if(!hasDraft)return;const guard=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue='';};window.addEventListener('beforeunload',guard);return()=>window.removeEventListener('beforeunload',guard);},[hasDraft]);
 useEffect(()=>{if(!undo)return;const timer=window.setTimeout(()=>setUndo(null),Math.max(0,Date.parse(undo.expiresAt)-Date.now()));return()=>window.clearTimeout(timer);},[undo]);
 const setDraft=(id:string,value:string)=>setDrafts(prev=>({...prev,[id]:value}));
 const back=()=>{setSelected(null);requestAnimationFrame(()=>listHeading.current?.focus());};
 const update=async(patch:InboxStatePatch)=>{if(!current)return;const r=await data.updateContact(current._id,patch);setNotice('error' in r?{text:r.error,error:true}:{text:'Message status saved.'});if('data' in r&&'archived' in patch)back();};
 const reply=async()=>{if(!current)return;const id=current._id,value=drafts[id]?.trim();if(!value)return;const r=await data.replyToContact(id,value);if('error' in r)setNotice({text:r.error,error:true});else{setDraft(id,'');setNotice({text:'Reply sent and saved.'});}};
 const remove=async()=>{if(!confirm)return;const r=await data.deleteContact(confirm);if('error' in r)setNotice({text:r.error,error:true});else{setUndo(r.data);setDraft(confirm,'');setNotice({text:'Message deleted. Undo is available for 10 minutes.'});back();}setConfirm(null);};
 const restore=async()=>{if(!undo)return;const r=await data.restoreContact(undo.token);if('error' in r)setNotice({text:r.error,error:true});else{setUndo(null);setNotice({text:'Message restored.'});}};
 const inputClass='min-h-11 min-w-0 rounded-lg border border-line-strong bg-surface px-3 text-sm';
 return <section className="space-y-5">
  <header className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-3xl font-semibold tracking-tight">Inbox <span className="align-middle font-mono text-sm text-ink-muted">{unread} unread</span></h1><p className="text-sm text-ink-muted">Manage portfolio messages and replies.</p></div><Button variant="secondary" disabled={busy||data.loading} onClick={()=>void data.fetchContacts()}>Refresh</Button></header>
  {notice&&<Toast message={notice.text} tone={notice.error?'danger':'success'} onDismiss={()=>setNotice(null)}/>}
  {undo&&<div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-surface p-3"><p className="text-sm">Recently deleted message</p><Button variant="secondary" disabled={busy} onClick={()=>void restore()}>Undo delete</Button></div>}
  {data.loading&&!messages.length?<State kind="loading" title="Loading messages"/>:data.error?<State kind="error" title="Inbox unavailable" description={data.error} onRetry={()=>void data.fetchContacts()}/>:<div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(290px,0.8fr)_minmax(0,1.2fr)]">
   <section className={`min-w-0 overflow-hidden rounded-xl border border-line bg-surface ${current?'hidden xl:block':''}`} aria-label="Message list">
    <div className="space-y-3 border-b border-line p-4"><h2 ref={listHeading} tabIndex={-1} className="font-semibold">Messages <span className="font-mono text-xs text-ink-muted">{visible.length}</span></h2>
     <input className={`w-full ${inputClass}`} aria-label="Search messages" placeholder="Search sender or message..." value={query} onChange={e=>{setQuery(e.target.value);setSelected(null);}}/>
     <div className="grid grid-cols-2 gap-2">
      <select className={inputClass} aria-label="Filter messages" value={filter} onChange={e=>{setFilter(e.target.value as InboxFilter);setSelected(null);}}><option value="inbox">Inbox</option><option value="unread">Unread</option><option value="pending">Awaiting reply</option><option value="replied">Replied</option><option value="archived">Archived</option></select>
      <select className={inputClass} aria-label="Sort messages" value={sort} onChange={e=>setSort(e.target.value as InboxSort)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select>
     </div>
    </div>
    {visible.length?<InboxList items={visible} selected={selected} busy={busy} onSelect={setSelected}/>:<div className="p-4"><State kind="empty" title={messages.length?'No matching messages':'No messages yet'} description="New portfolio enquiries will appear here."/></div>}
   </section>
   <section className={`min-w-0 rounded-xl border border-line bg-surface ${current?'':'hidden xl:block'}`}>
    {current?<InboxDetail key={current._id} message={current} busy={busy} draft={drafts[current._id]??''} onDraft={v=>setDraft(current._id,v)} onBack={back} onUpdate={p=>void update(p)} onReply={()=>void reply()} onDelete={()=>setConfirm(current._id)}/>:<div className="p-5"><State kind="empty" title="Select a message" description="Read an enquiry or send a reply."/></div>}
   </section>
  </div>}
  <ConfirmDialog open={!!confirm} title="Delete this message?" description="Remove the message and its reply from the inbox. Undo is available for 10 minutes." confirmLabel="Delete message" busy={busy} onCancel={()=>setConfirm(null)} onConfirm={()=>void remove()}/>
 </section>;
}
