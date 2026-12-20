import {lazy,Suspense,useEffect,useState,useCallback} from 'react';
import {useNavigate,useSearchParams} from 'react-router-dom';
import {api} from '../utils/api';
import type {Settings as AppSettings} from '../types';
import type {AdminSection} from '../types/admin';
import {adminDestinations,adminPath,adminSection} from '../utils/adminNavigation';
import {AdminShell} from '../components/admin/ui/AdminShell';
import {AdminOverviewPanel} from '../components/admin/AdminOverviewPanel';
import {useAdminOverview} from '../hooks/useAdminOverview';
import {usePublication} from '../hooks/usePublication';
import {State} from '../components/ui/State';

const SkillsTab=lazy(()=>import('../components/admin/SkillsTab').then(m=>({default:m.SkillsTab})));
const ProjectsTab=lazy(()=>import('../components/admin/ProjectsTab').then(m=>({default:m.ProjectsTab})));
const ExperiencesTab=lazy(()=>import('../components/admin/ExperiencesTab').then(m=>({default:m.ExperiencesTab})));
const ContactsTab=lazy(()=>import('../components/admin/ContactsTab').then(m=>({default:m.ContactsTab})));
const ProjectTypesTab=lazy(()=>import('../components/admin/ProjectTypesTab').then(m=>({default:m.ProjectTypesTab})));
const Settings=lazy(()=>import('../components/Settings').then(m=>({default:m.Settings})));

export function AdminDashboard() {
  const [params]=useSearchParams();
  const navigate=useNavigate();
  const [visibility,setVisibility]=useState({showSettings:true,showLearning:true});
  const overview=useAdminOverview();
  const publication=usePublication();
  useEffect(()=>{
    let active=true;
    const update=(settings:AppSettings)=>{
      if(active&&settings.visibility)setVisibility({showSettings:settings.visibility.showAdmin??true,showLearning:settings.visibility.showLearning??true});
    };
    void api.getLive<AppSettings>('/settings').then(response=>{if('data' in response)update(response.data);});
    const listener=(event:Event)=>update((event as CustomEvent<AppSettings>).detail);
    window.addEventListener('settings:updated',listener);
    return()=>{active=false;window.removeEventListener('settings:updated',listener);};
  },[]);
  const items=adminDestinations(visibility.showSettings,visibility.showLearning);
  const section=adminSection(params.get('tab'),items);
  const addSkill=()=>navigate("/admin/dashboard?tab=skills&add=skill");
  const addProject=()=>navigate("/admin/dashboard?tab=projects&add=project");
  const addExperience=()=>navigate("/admin/dashboard?tab=experiences&add=experience");
  const clearExperienceAdd=useCallback(()=>navigate("/admin/dashboard?tab=experiences",{replace:true}),[navigate]);
  const clearProjectAdd=useCallback(()=>navigate("/admin/dashboard?tab=projects",{replace:true}),[navigate]);
  const clearAdd=useCallback(()=>navigate("/admin/dashboard?tab=skills",{replace:true}),[navigate]);
  const select=(target:AdminSection)=>{
    if(items.some(item=>item.id===target))navigate(adminPath(target));
  };
  return <AdminShell active={section} items={items} pending={overview.state.status==='success'?(overview.state.data.counts.unreadMessages??overview.state.data.counts.pendingReplies):undefined} publication={publication} onSelect={select} onAddSkill={addSkill} onAddProject={addProject} onAddExperience={addExperience}>
    {section==='overview'?<AdminOverviewPanel state={overview.state} refresh={overview.refresh} publication={publication} onSelect={select} canEditSettings={visibility.showSettings} onAddSkill={addSkill} onAddProject={addProject} onAddExperience={addExperience}/>:
      <Suspense fallback={<State kind="loading" title="Loading section"/>}>
        <div key={section} className="min-w-0 space-y-5">
          {!['skills','projects','project-types','experiences','contacts'].includes(section)&&<h1 className="text-3xl font-semibold tracking-tight">{items.find(item=>item.id===section)?.label}</h1>}
          {/* The existing CRUD panels remain functional until their dedicated rebuild PRs. */}
          {section==='skills'&&<SkillsTab addRequested={params.get('add')==='skill'} onAddHandled={clearAdd}/>}
          {section==='projects'&&<ProjectsTab addRequested={params.get('add')==='project'} onAddHandled={clearProjectAdd}/>}
          {section==='project-types'&&<ProjectTypesTab/>}
          {section==='experiences'&&<ExperiencesTab addRequested={params.get('add')==='experience'} onAddHandled={clearExperienceAdd}/>}
          {section==='contacts'&&<ContactsTab/>}
          {section==='settings'&&<Settings/>}
        </div>
      </Suspense>}
  </AdminShell>;
}
