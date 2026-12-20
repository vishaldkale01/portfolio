import type {ResourceState} from '../../types';
import type {AdminOverview,AdminSection} from '../../types/admin';
import type {Publication} from '../../hooks/usePublication';
import {StatCard} from './ui/StatCard';
import {Icon} from './ui/Icon';
import {State} from '../ui/State';
import {Button} from '../Button';

function formatTime(value:string|null) {
  if(!value||!Number.isFinite(Date.parse(value)))return 'Not yet published';
  return new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short'}).format(new Date(value));
}
export function AdminOverviewPanel({state,refresh,publication,onSelect,canEditSettings,onAddSkill,onAddProject,onAddExperience}:{state:ResourceState<AdminOverview>;refresh:()=>void;publication:Publication;onSelect:(section:AdminSection)=>void;canEditSettings:boolean;onAddSkill:()=>void;onAddProject:()=>void;onAddExperience:()=>void}){
  const {status,saved,published,error,submitting,publish}=publication;
  const overview=state.status==='success'?state.data:null;
  const counts=overview?.counts;
  return <div className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h1 className="text-3xl font-semibold tracking-tight">Overview</h1><p className="mt-1 text-sm text-ink-muted">Manage your portfolio content and publishing.</p></div>
      <Button type="button" onClick={()=>void publish()} isLoading={submitting} disabled={!status}><Icon name="publish" className="mr-2 h-4 w-4"/>Publish now</Button>
    </div>
    {state.status==='loading'&&<State kind="loading" title="Loading overview"/>}
    {state.status==='error'&&<State kind="error" title="Overview unavailable" description={state.error} onRetry={refresh}/>}
    {counts&&<div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      <StatCard label="Skills" value={counts.skills} detail="Technical skills" icon="skills" onClick={()=>onSelect('skills')}/>
      <StatCard label="Projects" value={counts.projects} detail="Portfolio projects" icon="projects" onClick={()=>onSelect('projects')}/>
      <StatCard label="Project types" value={counts.projectTypes} detail="Persistent taxonomy" icon="tag" onClick={()=>onSelect('project-types')}/>
      <StatCard label="Experience" value={counts.experiences} detail="Career entries" icon="experience" onClick={()=>onSelect('experiences')}/>
    </div>}
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <div className="space-y-4">
        <section className="overflow-hidden rounded-xl border border-line bg-surface">
          <header className="border-b border-line px-4 py-3"><h2 className="font-semibold">Recent content updates</h2><p className="text-xs text-ink-muted">Record timestamps; revision history will be added separately.</p></header>
          {overview&&overview.recentContent.length===0&&<p className="p-5 text-sm text-ink-muted">No timestamped content yet.</p>}
          {overview?.recentContent.map(entry=><button key={`${entry.collection}:${entry.id}`} type="button" onClick={()=>onSelect(entry.collection)} className="flex w-full items-center gap-3 border-b border-line px-4 py-3 text-left last:border-0 hover:bg-surface-raised">
            <span className="rounded-lg bg-surface-raised p-2 text-action-text"><Icon name={entry.collection==='experiences'?'experience':entry.collection}/></span>
            <span className="min-w-0 flex-1"><span className="block break-words text-sm font-semibold">{entry.title}</span><span className="text-xs text-ink-muted">{entry.collection} · {entry.updatedAt&&entry.updatedAt!==entry.createdAt?'Updated':'Created'}</span></span>
            <span className="max-w-[110px] shrink-0 text-right font-mono text-[11px] text-ink-muted">{formatTime(entry.updatedAt??entry.createdAt)}</span>
          </button>)}
          {!overview&&<p className="p-5 text-sm text-ink-muted">Content updates appear when the overview loads.</p>}
        </section>
        <section className="rounded-xl border border-line bg-surface">
          <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3"><h2 className="font-semibold">Inbox</h2>{counts&&<span className="rounded-md bg-surface-raised px-2 py-1 font-mono text-xs text-action-text">{counts.unreadMessages??counts.pendingReplies} unread · {counts.pendingReplies} awaiting reply</span>}</header>
          <div className="flex flex-wrap items-center justify-between gap-3 p-4"><p className="text-sm text-ink-muted">Review and reply to contact messages.</p><Button variant="secondary" onClick={()=>onSelect('contacts')}>Open inbox <Icon name="chevron" className="ml-1 h-4 w-4"/></Button></div>
        </section>
      </div>
      <div className="space-y-4">
        <section className="rounded-xl border border-line bg-surface">
          <header className="flex items-center justify-between gap-2 border-b border-line px-4 py-3"><h2 className="font-semibold">Publication</h2><span className={`text-xs font-semibold ${status&&published&&!error?'text-status-success':'text-status-warning'}`}>{error?'Unavailable':status?published?'Published':'Pending':'Checking'}</span></header>
          <div className="space-y-3 p-4">
            <div className="rounded-lg border border-action/30 bg-action/10 p-4"><p className="font-mono text-xs text-ink-muted">Live revision</p><p className="mt-1 font-mono text-3xl text-action-text">{status?`#${status.published_revision}`:'—'}</p><p className="mt-1 text-xs text-ink-muted">{formatTime(status?.published_at??null)}</p></div>
            <div className="flex items-center justify-between gap-2 text-sm"><span className="text-ink-muted">D1 saved revision</span><span className="font-mono">{status?saved:'—'}</span></div>
            <div className="flex items-center justify-between gap-2 text-sm"><span className="text-ink-muted">Public snapshot</span><span className={published&&!error?'text-status-success':'text-ink-muted'}>{error?'Unknown':status?published?'In sync':'Pending': 'Unknown'}</span></div>
            {(error||status?.last_error)&&<p role="alert" className="break-words rounded-md border border-status-warning p-2 text-xs text-status-warning">{error??status?.last_error}</p>}
            <Button variant="secondary" className="w-full" onClick={()=>void publication.refresh()}>Refresh publication status</Button>
          </div>
        </section>
        <section className="rounded-xl border border-line bg-surface">
          <header className="border-b border-line px-4 py-3"><h2 className="font-semibold">Quick actions</h2></header>
          {([{section:'skills',label:'Add skill'},{section:'projects',label:'Add project'},{section:'experiences',label:'Add experience'},{section:'settings',label:'Edit profile'}] as const).filter(action=>action.section!=='settings'||canEditSettings).map(action=><button type="button" key={action.section} onClick={()=>action.section==='skills'?onAddSkill():action.section==='projects'?onAddProject():action.section==='experiences'?onAddExperience():onSelect(action.section)} className="flex min-h-11 w-full items-center gap-3 border-b border-line px-4 py-2 text-left text-sm last:border-0 hover:bg-surface-raised"><Icon name={action.section==='settings'?'settings':'plus'} className="h-4 w-4 text-action-text"/><span className="flex-1">{action.label}</span><Icon name="chevron" className="h-4 w-4 text-ink-muted"/></button>)}
        </section>
      </div>
    </div>
  </div>;
}
