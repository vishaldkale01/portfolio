import {useEffect,useRef,useState} from 'react';
import type {InboxMessage,InboxStatePatch} from '../../../types/adminInbox';
import {inboxDate,isUnread} from '../../../utils/adminInbox';
import {Button} from '../../Button';
import {Tag} from '../../ui/Tag';
export function InboxDetail({message,busy,draft,onDraft,onBack,onUpdate,onReply,onDelete}:{message:InboxMessage;busy:boolean;draft:string;onDraft:(text:string)=>void;onBack:()=>void;onUpdate:(patch:InboxStatePatch)=>void;onReply:()=>void;onDelete:()=>void}){
 const heading=useRef<HTMLHeadingElement>(null),actions=useRef<HTMLDivElement>(null),returnFocus=useRef(false),[confirmSend,setConfirmSend]=useState(false);
 useEffect(()=>{if(confirmSend){actions.current?.querySelector('button')?.focus();returnFocus.current=true;}else if(returnFocus.current){actions.current?.querySelector('button')?.focus();returnFocus.current=false;}},[confirmSend]);
 useEffect(()=>{heading.current?.focus({preventScroll:true});},[message._id]);
 return <article aria-label="Message detail" className="min-w-0 space-y-5 p-4 sm:p-5">
  <Button variant="secondary" className="xl:hidden" onClick={onBack} disabled={busy}>← Back to messages</Button>
  <header className="space-y-2">
   <div className="flex flex-wrap items-center gap-2"><Tag tone={isUnread(message)?'info':'neutral'}>{isUnread(message)?'Unread':'Read'}</Tag><Tag tone={message.status==='pending'?'warning':'success'}>{message.status==='pending'?'Awaiting reply':'Replied'}</Tag>{message.archivedAt&&<Tag>Archived</Tag>}</div>
   <h2 ref={heading} tabIndex={-1} className="break-words text-xl font-semibold">{message.name}</h2>
   <a className="break-all text-sm text-action-text underline" href={`mailto:${message.email}`}>{message.email}</a>
   <p className="font-mono text-xs text-ink-muted">{inboxDate(message.createdAt)}</p>
  </header>
  <div className="flex flex-wrap gap-2 border-y border-line py-3">
   <Button variant="secondary" size="sm" disabled={busy} onClick={()=>onUpdate({read:isUnread(message)})}>{isUnread(message)?'Mark read':'Mark unread'}</Button>
   <Button variant="secondary" size="sm" disabled={busy} onClick={()=>onUpdate({archived:!message.archivedAt})}>{message.archivedAt?'Move to inbox':'Archive'}</Button>
   <Button variant="danger" size="sm" disabled={busy} onClick={onDelete}>Delete</Button>
  </div>
  <section className="space-y-2"><h3 className="text-sm font-semibold text-ink-muted">Message</h3><p className="whitespace-pre-wrap break-words rounded-lg border border-line bg-canvas p-4 text-sm leading-relaxed">{message.message}</p></section>
  {message.reply&&<section className="space-y-2"><h3 className="text-sm font-semibold">Your reply</h3><p className="whitespace-pre-wrap break-words rounded-lg border border-action/30 bg-action/10 p-4 text-sm">{message.reply}</p>{message.replyDate&&<p className="text-xs text-ink-muted">{inboxDate(message.replyDate)}</p>}</section>}
  {message.status==='pending'&&<form className="space-y-3" onSubmit={e=>{e.preventDefault();if(draft.trim())setConfirmSend(true);}}>
   <label htmlFor="inbox-reply" className="block text-sm font-semibold">Write a reply</label>
   <textarea id="inbox-reply" rows={5} maxLength={10000} value={draft} onChange={e=>{onDraft(e.target.value);setConfirmSend(false);}} disabled={busy} required className="w-full rounded-lg border border-line-strong bg-canvas p-3 text-sm" placeholder="Write your response..."/>
   <p className="text-xs text-ink-muted">{draft.length}/10,000 · Sends an email to this visitor.</p>
   <div ref={actions}>{confirmSend?<div className="space-y-2 rounded-lg border border-line-strong p-3" role="group" aria-label="Confirm email delivery"><p className="break-all text-sm">Send reply to {message.email}?</p><div className="flex flex-wrap gap-2"><Button type="button" disabled={busy} variant="secondary" onClick={()=>setConfirmSend(false)}>Cancel</Button><Button type="button" isLoading={busy} disabled={!draft.trim()} onClick={()=>{setConfirmSend(false);onReply();}}>Confirm send</Button></div></div>:<Button type="submit" disabled={busy||!draft.trim()}>Send reply</Button>}</div>
  </form>}
 </article>;
}
