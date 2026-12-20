import {useCallback,useRef,useState} from 'react';
import {commentApi} from '../../../utils/learningApi';
import {commentList} from '../../../utils/learningIssueDetail';
import {useLearningRead} from '../../../hooks/usePublicLearning';
import {State} from '../../ui/State';
import {Button} from '../../Button';
import {field} from './LearningUI';
import {ConfirmDialog} from '../../admin/ui/ConfirmDialog';

export function StudyDiscussion({taskId,admin}:{taskId:string;admin:boolean}){
  const [name,setName]=useState(''),[text,setText]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[feedback,setFeedback]=useState(''),[remove,setRemove]=useState<string|null>(null);
  const lock=useRef(false);
  const load=useCallback(async()=>{const r=await commentApi.getTaskComments(taskId);if('error'in r)throw Error(r.error);const list=commentList(r.data);if(!list)throw Error('Unexpected discussion response.');return list;},[taskId]);
  const state=useLearningRead(load,false);
  async function submit(e:React.FormEvent){
    e.preventDefault();if(lock.current||!text.trim()||(!admin&&!name.trim()))return;
    lock.current=true;setBusy(true);setError('');setFeedback('');
    try{const r=admin?await commentApi.addAdminComment(taskId,text.trim(),'Admin'):await commentApi.addComment(taskId,text.trim(),name.trim());if('error'in r)throw Error(r.error);setName('');setText('');setFeedback('Comment posted.');await state.refresh();}catch(e){setError(e instanceof Error?e.message:'Unable to post comment.');}finally{lock.current=false;setBusy(false);}
  }
  async function deleteComment(){
    if(!admin||!remove||lock.current)return;
    lock.current=true;setBusy(true);setError('');setFeedback('');
    try{const r=await commentApi.deleteComment(remove);if('error'in r)throw Error(r.error);setRemove(null);setFeedback('Comment deleted.');await state.refresh();}catch(e){setError(e instanceof Error?e.message:'Unable to delete comment.');}finally{lock.current=false;setBusy(false);}
  }
  return <section className="space-y-4"><h2 className="text-xl font-semibold">Discussion</h2><p className="text-sm text-ink-muted">Ask a question or share what you learned. Comments on public topics are public.</p>
    <form onSubmit={submit} className="space-y-3">{!admin&&<label className="block text-sm font-medium">Your name<input required maxLength={100} value={name} onChange={e=>setName(e.target.value)} className={field+' mt-1'} disabled={busy}/></label>}<label className="block text-sm font-medium">Comment<textarea required maxLength={10000} rows={4} value={text} onChange={e=>setText(e.target.value)} className={field+' mt-1 resize-y'} disabled={busy}/></label><Button type="submit" disabled={!text.trim()||(!admin&&!name.trim())} isLoading={busy}>{admin?'Post reply':'Post comment'}</Button></form>
    {error&&<p role="alert" className="text-sm text-status-danger">{error}</p>}{feedback&&<p role="status" className="text-sm text-status-success">{feedback}</p>}
    {state.loading&&!state.data&&<State kind="loading" title="Loading discussion"/>}{state.error&&<State kind="error" title="Unable to load discussion" description={state.error} onRetry={()=>void state.refresh()}/>}
    {state.data?.length?<ul className="divide-y divide-line border-t border-line">{state.data.map(c=><li key={c._id} className="py-4"><div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted"><strong className="break-words text-ink">{c.author}</strong>{c.isAdminComment&&<span className="text-action-text">Admin</span>}<time dateTime={c.createdAt}>{new Date(c.createdAt).toLocaleDateString()}</time></div><p className="mt-2 whitespace-pre-wrap break-words text-sm [overflow-wrap:anywhere]">{c.content}</p>{admin&&<button onClick={()=>setRemove(c._id)} disabled={busy} className="mt-2 min-h-11 text-xs text-status-danger">Delete comment</button>}</li>)}</ul>:state.data&&<p className="text-sm text-ink-muted">No comments yet.</p>}
    <ConfirmDialog open={!!remove} title="Delete comment?" description="This permanently removes the comment." confirmLabel="Delete" busy={busy} onCancel={()=>setRemove(null)} onConfirm={()=>void deleteComment()}/>
  </section>;
}
