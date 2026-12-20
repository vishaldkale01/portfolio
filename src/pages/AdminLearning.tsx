import {lazy,Suspense} from 'react';
import {useNavigate,useSearchParams} from 'react-router-dom';
import {AdminShell} from '../components/admin/ui/AdminShell';
import {LearningWorkspace} from '../components/learning/workspace/LearningWorkspace';
import {useAdminOverview} from '../hooks/useAdminOverview';
import {usePublication} from '../hooks/usePublication';
import {adminDestinations,adminPath} from '../utils/adminNavigation';
import {State} from '../components/ui/State';

const LearningManager=lazy(()=>import('../components/learning/management/LearningManager'));

function WorkspaceShell(){
  const navigate=useNavigate();
  const [params]=useSearchParams();
  const manage=params.get('view')==='manage'||params.get('view')==='legacy';
  const overview=useAdminOverview();
  const publication=usePublication();
  return <AdminShell active="learning" items={adminDestinations()} pending={overview.state.status==='success'?(overview.state.data.counts.unreadMessages??overview.state.data.counts.pendingReplies):undefined}
    publication={publication} onSelect={section=>navigate(adminPath(section))}
    onAddSkill={()=>navigate('/admin/dashboard?tab=skills&add=skill')}
    onAddProject={()=>navigate('/admin/dashboard?tab=projects&add=project')}
    onAddExperience={()=>navigate('/admin/dashboard?tab=experiences&add=experience')}>
    {manage?<Suspense fallback={<State kind="loading" title="Loading learning manager"/>}><LearningManager/></Suspense>:<LearningWorkspace/>}
  </AdminShell>;
}
export default function AdminLearning(){return <WorkspaceShell/>;}
