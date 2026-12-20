import {useCallback,useEffect,useRef,useState} from 'react';
import {commentApi,type TaskComment} from '../../../utils/learningApi';
import {commentList} from '../../../utils/learningIssueDetail';
import {Button} from '../../Button';
import {ConfirmDialog} from '../../admin/ui/ConfirmDialog';
import {State} from '../../ui/State';
export function IssueDiscussion({taskId,isPublic,onDirty,onBusy}:{taskId:string;isPublic:boolean;onDirty:(dirty:boolean)=>void;onBusy:(busy:boolean)=>void}){
 const [state,setState]=useState<{kind:'loading'|'ready'|'error';comments:TaskComment[];error?:string}>({kind:'loading',comments:[]});
 const [draft,setDraft]=useState('');
 const [deleteId,setDeleteId]=useState<string|null>(null);
 const [busy,setBusy]=useState(false);
 const [feedback,setFeedback]=useState('');
 const [error,setError]=useState('');
 const generation=useRef(0);
 const lock=useRef(false);
 const refresh=useCallback(async()=>{
  const id=++generation.current;setState(old=>({...old,kind:'loading'}));
  const res=await commentApi.getTaskComments(taskId);
  if(id!==generation.current)return;
  if('error' in res){setState(old=>({...old,kind:'error',error:res.error}));return;}
  const comments=commentList(res.data);
  setState(comments?{kind:'ready',comments}:{kind:'error',comments:[],error:'Unexpected comment response.'});
 },[taskId]);
 useEffect(()=>{void refresh();const invalidate=()=>{generation.current++;};return invalidate;},[refresh]);
 const send=async()=>{
  if(lock.current||!draft.trim())return;
  lock.current=true;setBusy(true);onBusy(true);setError('');setFeedback('');
  try{
   const res=await commentApi.addAdminComment(taskId,draft.trim(),'Admin');
   if('error' in res){setError(res.error);return;}
   setDraft('');onDirty(false);setFeedback('Comment posted.');await refresh();
  }catch{setError('Unable to post. Refresh the discussion before retrying.');}
  finally{lock.current=false;setBusy(false);onBusy(false);}
 };
 const remove=async()=>{
  if(!deleteId||lock.current)return;
  lock.current=true;setBusy(true);onBusy(true);setError('');setFeedback('');
  try{const res=await commentApi.deleteComment(deleteId);if('error' in res){setError(res.error);return;}setDeleteId(null);setFeedback('Comment deleted.');await refresh();}catch{setError('Unable to delete comment.');}finally{lock.current=false;setBusy(false);onBusy(false);}
 };
 return <section className="space-y-3">
  <p className="text-xs text-ink-muted">{isPublic?'Replies here are public. Use Notes for private learning records.':'This discussion belongs to a private project.'}</p>
  <form className="space-y-2" onSubmit={e=>{e.preventDefault();void send();}}><label className="block text-sm font-medium">{isPublic?'Public reply':'Reply'}<textarea rows={3} maxLength={10000} required value={draft} onChange={e=>{setDraft(e.target.value);onDirty(!!e.target.value.trim());}} className="mt-1 w-full min-w-0 rounded-lg border border-line bg-canvas p-3 text-sm" disabled={busy}/></label><Button type="submit" isLoading={busy} disabled={!draft.trim()}>Post reply</Button></form>
  {feedback&&<p role="status" className="text-sm text-status-success">{feedback}</p>}{error&&<p role="alert" className="text-sm text-status-danger">{error}</p>}
  {state.kind==='loading'?<State kind="loading" title="Loading discussion"/>:state.kind==='error'?<State kind="error" title="Unable to load discussion" description={state.error} onRetry={()=>void refresh()}/>:state.comments.length?<ul className="space-y-2">{state.comments.map(comment=><li key={comment._id} className="rounded-lg border border-line p-3"><div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted"><strong className="break-words text-ink">{comment.author}</strong>{comment.isAdminComment&&<span>Admin</span>}<time dateTime={comment.createdAt}>{comment.createdAt.slice(0,10)}</time></div><p className="mt-2 whitespace-pre-wrap break-words text-sm [overflow-wrap:anywhere]">{comment.content}</p><button type="button" disabled={busy} onClick={()=>setDeleteId(comment._id)} className="mt-2 min-h-11 rounded-lg border border-line px-3 text-xs text-status-danger">Delete comment</button></li>)}</ul>:<p className="text-sm text-ink-muted">No comments yet.</p>}
 <ConfirmDialog open={!!deleteId} title="Delete comment?" description="This permanently removes the comment." confirmLabel="Delete" busy={busy} onCancel={()=>setDeleteId(null)} onConfirm={()=>void remove()}/>
 </section>;
}
