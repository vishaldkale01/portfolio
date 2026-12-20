import {useState} from 'react';
import {Link} from 'react-router-dom';
import {useAdmin} from '../context/AdminContext';
import {useLearningRead,readSummaries} from '../hooks/usePublicLearning';
import {Progress,field,panel} from '../components/learning/public/LearningUI';
import {State} from '../components/ui/State';
import {dateLabel} from '../utils/publicLearning';
import {plainLearningText} from '../utils/learningWorkspace';

export default function Learning(){
  const {isAuthenticated}=useAdmin();
  const {data,loading,error,refresh}=useLearningRead(readSummaries);
  const [query,setQuery]=useState('');
  const [status,setStatus]=useState('all');
  const plans=data??[];
  const visible=plans.filter(({plan})=>(status==='all'||plan.status===status)&&[plan.title,plan.description,...(plan.goals??[])].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  return <div className="mx-auto max-w-6xl space-y-7">
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
      <div className="max-w-2xl"><p className="font-mono text-xs text-action-text">Learning journal</p><h1 className="mt-2 text-3xl font-semibold sm:text-4xl">Learning roadmaps</h1><p className="mt-3 text-ink-muted">Follow my progress through backend engineering, interview preparation and hands-on projects.</p></div>
      {isAuthenticated&&<Link to="/admin/learning" className="button-secondary text-sm">Open learning workspace</Link>}
    </header>
    <div className="flex flex-wrap items-end gap-3"><label className="min-w-0 flex-1 text-sm font-medium">Search roadmaps<input className={field+' mt-1'} type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search by topic or title"/></label><label className="w-full text-sm font-medium sm:w-40">Status<select className={field+' mt-1'} value={status} onChange={e=>setStatus(e.target.value)}><option value="all">All statuses</option>{['active','completed','paused','archived'].map(s=><option key={s} value={s}>{s[0].toUpperCase()+s.slice(1)}</option>)}</select></label></div>
    {loading&&!data?<State kind="loading" title="Loading roadmaps"/>:null}
    {error&&<State kind="error" title="Unable to load roadmaps" description={error} onRetry={()=>void refresh()}/>}
    {data&&<><p className="text-sm text-ink-muted" role="status">{visible.length} of {plans.length} public roadmaps</p>
      {visible.length===0?<State kind="empty" title={plans.length?'No matching roadmaps':'No public roadmaps yet'} description={plans.length?'Try a different search or status.':undefined}/>:<div className="grid gap-4 md:grid-cols-2">{visible.map(({plan,total,completed})=><Link to={'/learning/'+plan._id} key={plan._id} className={panel+' flex min-w-0 flex-col gap-4 p-5 hover:border-action'}>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs"><span className="rounded-md border border-line px-2 py-1 capitalize text-ink-muted">{plan.status}</span>{dateLabel(plan.targetEndDate)&&<span className="font-mono text-ink-muted">Target {dateLabel(plan.targetEndDate)}</span>}</div>
        <div className="flex-1"><h2 className="break-words text-xl font-semibold">{plan.title}</h2>{plan.description&&<p className="mt-2 line-clamp-3 text-sm leading-6 text-ink-muted">{plainLearningText(plan.description)}</p>}</div>
        {total!==null&&completed!==null?<Progress completed={completed} total={total} label={plan.title+' completion'}/>:<p className="text-sm text-ink-muted">Progress unavailable</p>}
        <div className="flex items-center justify-between border-t border-line pt-3 text-sm font-medium text-action-text"><span>View roadmap</span><span aria-hidden="true">→</span></div>
      </Link>)}</div>}
    </>}
  </div>;
}
