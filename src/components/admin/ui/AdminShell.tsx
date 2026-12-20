import {useEffect,useRef,useState,type PropsWithChildren} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {useAdmin} from '../../../context/AdminContext';
import type {AdminCommand,AdminDestination,AdminSection} from '../../../types/admin';
import type {Publication} from '../../../hooks/usePublication';
import {Icon} from './Icon';
import {Sidebar} from './Sidebar';
import {Topbar} from './Topbar';
import {Drawer} from './Drawer';
import {CommandPalette} from './CommandPalette';
import {ConfirmDialog} from './ConfirmDialog';

const themeScope='dark:[--canvas:11_17_32] dark:[--surface:21_31_48] dark:[--raised:28_43_62] dark:[--line:42_57_81] dark:[--line-strong:75_96_125] dark:[--action:94_234_212] dark:[--action-text:94_234_212] dark:[--action-hover:153_246_228] dark:[--action-on:9_38_36] dark:[--focus:96_165_250]';
export function AdminShell({active,items,pending,publication,navigationDirty=false,onSelect,onAddSkill,onAddProject,onAddExperience,children}:{active:AdminSection;items:AdminDestination[];pending?:number;publication:Publication;navigationDirty?:boolean;onSelect:(section:AdminSection)=>void;onAddSkill:()=>void;onAddProject:()=>void;onAddExperience:()=>void}&PropsWithChildren){
  const [collapsed,setCollapsed]=useState(false);
  const [menu,setMenu]=useState(false);
  const [palette,setPalette]=useState(false);
  const [pendingNavigation,setPendingNavigation]=useState<(()=>void)|null>(null);
  const guard=(action:()=>void)=>{if(navigationDirty){setMenu(false);setPalette(false);setPendingNavigation(()=>action);}else action();};
  const {logout}=useAdmin();
  const navigate=useNavigate();
  const main=useRef<HTMLElement>(null);
  const previous=useRef(active);
  useEffect(()=>{if(previous.current!==active){previous.current=active;main.current?.focus({preventScroll:true});}},[active]);
  const logOut=()=>guard(()=>{logout();navigate('/admin/login',{replace:true});});
  const choose=(section:AdminSection)=>{setMenu(false);if(section!==active)guard(()=>onSelect(section));};
  useEffect(()=>{
    const listener=(e:KeyboardEvent)=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(document.querySelector('dialog[open]'))return;setMenu(false);setPalette(true);}};
    window.addEventListener('keydown',listener);return()=>window.removeEventListener('keydown',listener);
  },[]);
  const commands:AdminCommand[]=[...items.map(item=>({id:item.id,label:`Go to ${item.label}`,description:'Navigation',icon:item.icon,run:()=>choose(item.id)})),
    {id:'add-skill',label:'Add skill',description:'Content',icon:'plus',run:()=>{setMenu(false);guard(onAddSkill);}},
    {id:'add-project',label:'Add project',description:'Content',icon:'plus',run:()=>{setMenu(false);guard(onAddProject);}},
    {id:'add-experience',label:'Add experience',description:'Content',icon:'plus',run:()=>{setMenu(false);guard(onAddExperience);}},
    {id:'publish',label:'Publish now',description:'Public snapshot',icon:'publish',run:()=>{if(!publication.submitting)void publication.publish();}},
    {id:'portfolio',label:'View portfolio',icon:'external',run:()=>guard(()=>navigate('/'))},
  ];
  const label=items.find(item=>item.id===active)?.label??'Overview';
  return <div className={`min-h-dvh bg-canvas text-ink ${themeScope}`}>
    <a href="#admin-main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-surface focus:p-3">Skip to admin content</a>
    <div className={`grid min-h-dvh grid-cols-1 ${collapsed?'lg:grid-cols-[100px_minmax(0,1fr)]':'lg:grid-cols-[228px_minmax(0,1fr)]'}`}>
      <aside className="sticky top-0 hidden h-dvh overflow-y-auto border-r border-line bg-surface p-3 lg:block"><Sidebar items={items} active={active} collapsed={collapsed} pending={pending} onSelect={choose} onCollapse={()=>setCollapsed(v=>!v)}/></aside>
      <div className="min-w-0">
        <Topbar page={label} publication={publication} onSearch={()=>setPalette(true)} onMenu={()=>setMenu(true)} onLogout={logOut} onPortfolio={()=>guard(()=>navigate('/'))}/>
        <main ref={main} id="admin-main" tabIndex={-1} className="mx-auto w-full max-w-[1500px] px-4 pb-24 pt-5 sm:px-6 lg:px-8 lg:pb-10">{children}</main>
      </div>
    </div>
    <nav aria-label="Mobile workspace" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
      {([{id:'overview',label:'Overview',icon:'overview'},{id:'skills',label:'Content',icon:'projects'},{id:'contacts',label:'Inbox',icon:'inbox'}] as const).map(item=><button key={item.id} type="button" aria-current={(item.id==='skills'?['skills','projects','project-types','experiences'].includes(active):active===item.id)?'page':undefined} onClick={()=>choose(item.id)} className={`flex min-h-[64px] flex-col items-center justify-center gap-1 text-xs ${(item.id==='skills'?['skills','projects','project-types','experiences'].includes(active):active===item.id)?'text-action-text':'text-ink-muted'}`}><span className="relative"><Icon name={item.icon}/>{item.id==='contacts'&&!!pending&&<span className="absolute -right-3 -top-1 rounded-md bg-action px-1 text-[10px] font-bold text-action-on" aria-label={pending+' unread messages'}>{pending}</span>}</span>{item.label}</button>)}
      <button type="button" onClick={()=>setMenu(true)} className="flex min-h-[64px] flex-col items-center justify-center gap-1 text-xs text-ink-muted"><Icon name="menu"/>More</button>
    </nav>
    <Drawer title="Workspace" open={menu} onClose={()=>setMenu(false)}>
      <Sidebar items={items} active={active} pending={pending} onSelect={choose}/>
      <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4"><Link className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line px-3" to="/" onClick={e=>{e.preventDefault();guard(()=>navigate('/'));}}><Icon name="external"/>Portfolio</Link><button type="button" onClick={logOut} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line px-3"><Icon name="logout"/>Logout</button></div>
    </Drawer>
    <CommandPalette open={palette} onClose={()=>setPalette(false)} commands={commands}/>
    <ConfirmDialog open={!!pendingNavigation} title="Leave settings?" description="Unsaved settings or account edits will be lost." confirmLabel="Leave without saving" onCancel={()=>setPendingNavigation(null)} onConfirm={()=>{const action=pendingNavigation;setPendingNavigation(null);action?.();}}/>
  </div>;
}
