import {useEffect,useState} from 'react';
import {useTheme} from '../context/ThemeContext';
import {useAdminSettings} from '../hooks/useAdminSettings';
import {Button} from './Button';
import {State} from './ui/State';
import {Toast} from './ui/Toast';
import {AdminSettings} from './AdminSettings';
import {SettingsCard} from './admin/settings/SettingsCard';
import {PortfolioSettingsCards} from './admin/settings/PortfolioSettingsCards';
import {ConfirmDialog} from './admin/ui/ConfirmDialog';

export function Settings({onDirtyChange}:{onDirtyChange?:(value:boolean)=>void}){
 const data=useAdminSettings(),{theme,toggleTheme}=useTheme();
 const [accountDirty,setAccountDirty]=useState(false),[discard,setDiscard]=useState(false);
 const dirty=data.dirty||data.saving||accountDirty;
 useEffect(()=>{onDirtyChange?.(dirty);return()=>onDirtyChange?.(false);},[dirty,onDirtyChange]);
 useEffect(()=>{if(!dirty)return;const handle=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue='';};window.addEventListener('beforeunload',handle);return()=>window.removeEventListener('beforeunload',handle);},[dirty]);
 return <section className="space-y-5">
  <header><h1 className="text-3xl font-semibold tracking-tight">Settings</h1><p className="mt-1 text-sm text-ink-muted">Manage portfolio content, visibility, appearance and account security.</p></header>
  <nav aria-label="Settings sections" className="flex flex-wrap gap-2">{(['profile','contact','social','visibility','appearance','account'] as const).map((id,i)=><a key={id} href={'#'+id} className="flex min-h-11 items-center rounded-lg border border-line bg-surface px-3 text-sm hover:bg-surface-raised">{['Profile','Contact','Social','Visibility','Appearance','Account'][i]}</a>)}</nav>
  <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
   <div className="min-w-0 space-y-4">
    {data.loading?<State kind="loading" title="Loading portfolio settings"/>:!data.draft?<State kind="error" title="Portfolio settings unavailable" description={data.error??'No settings returned'} onRetry={()=>void data.load()}/>:<>
     <PortfolioSettingsCards draft={data.draft} onChange={data.setDraft} disabled={data.saving}/>
     <div className="sticky bottom-[76px] z-10 space-y-2 rounded-xl border border-line-strong bg-surface p-3 shadow-lg lg:bottom-4">
      {data.error&&<Toast message={data.error} tone="danger"/>}{data.notice&&<Toast message={data.notice} tone="success"/>}
      <div className="flex flex-wrap items-center justify-between gap-2"><p role="status" className="text-sm text-ink-muted">{data.saving?'Saving…':data.dirty?'Unsaved changes':'No unsaved changes'}</p><div className="flex flex-wrap gap-2"><Button variant="secondary" disabled={!data.dirty||data.saving} onClick={()=>setDiscard(true)}>Discard</Button><Button isLoading={data.saving} disabled={!data.dirty} onClick={()=>void data.save()}>Save settings</Button></div></div>
     </div>
    </>}
   </div>
   <div className="min-w-0 space-y-4">
    <SettingsCard id="appearance" title="Appearance" description="Theme preference for this browser. Other visitors keep their own preference.">
     <div className="grid grid-cols-2 gap-3">{(['light','dark'] as const).map(value=><button key={value} type="button" aria-pressed={theme===value} onClick={()=>{if(theme!==value)toggleTheme();}} className={`min-w-0 rounded-lg border p-3 text-left ${theme===value?'border-action':'border-line'}`}><div className={`mb-2 rounded-md border p-2 ${value==='dark'?'border-slate-600 bg-slate-950':'border-slate-300 bg-white'}`}><div className={`mb-1 h-2 w-1/2 rounded ${value==='dark'?'bg-teal-300':'bg-teal-700'}`}/><div className={`h-5 rounded ${value==='dark'?'bg-slate-800':'bg-slate-100'}`}/></div><span className="text-sm font-semibold">{value==='dark'?'Dark':'Light'}{theme===value?' · Active':''}</span></button>)}</div>
    </SettingsCard>
    <AdminSettings onDirtyChange={setAccountDirty}/>
   </div>
  </div>
  <ConfirmDialog open={discard} title="Discard portfolio changes?" description="Unsaved portfolio edits will be reset to the last saved values. Account fields are unaffected." confirmLabel="Discard" onCancel={()=>setDiscard(false)} onConfirm={()=>{data.discard();setDiscard(false);}}/>
 </section>;
}
