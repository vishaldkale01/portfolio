import { lazy, Suspense, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useAdmin } from '../context/AdminContext';
import { Settings } from '../components/Settings';
import { api } from '../utils/api';
import type { Settings as AppSettings } from '../types';
import type { AdminTabId } from '../types/admin';
import { getAdminTabs, resolveAdminTab } from '../utils/adminNavigation';
import { SkillsTab } from '../components/admin/SkillsTab';
import { ProjectsTab } from '../components/admin/ProjectsTab';
import { ExperiencesTab } from '../components/admin/ExperiencesTab';
import { ContactsTab } from '../components/admin/ContactsTab';
import { ProjectTypesTab } from '../components/admin/ProjectTypesTab';
import { PublicationFeedback } from '../components/admin/PublicationFeedback';
import { State } from '../components/ui/State';

const LearningManagementPanel = lazy(() => import('../components/learning/LearningManagementPanel'));

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<AdminTabId>('skills');
  const [showLearningTab, setShowLearningTab] = useState(true);
  const [showSettingsTab, setShowSettingsTab] = useState(true);
  const { isAuthenticated } = useAdmin();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) navigate('/admin/login');
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    let active = true;
    const update = (settings: AppSettings) => {
      if (!settings.visibility) return;
      setShowLearningTab(settings.visibility.showLearning ?? true);
      setShowSettingsTab(settings.visibility.showAdmin ?? true);
    };
    void api.get<AppSettings>('/settings').then(response => {
      if (active && 'data' in response) update(response.data);
    });
    const onUpdate = (event: Event) => update((event as CustomEvent<AppSettings>).detail);
    window.addEventListener('settings:updated', onUpdate);
    return () => {
      active = false;
      window.removeEventListener('settings:updated', onUpdate);
    };
  }, []);

  const availableTabs = getAdminTabs(showSettingsTab, showLearningTab);
  const selected = resolveAdminTab(activeTab, availableTabs);
  const learning = selected.id === 'learning';

  return (
    <div className="min-h-[calc(100dvh-4rem)] bg-canvas text-ink">
      <div className="mx-auto max-w-[1440px]">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-4 sm:px-6">
          <div>
            <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Admin workspace</h1>
            <p className="mt-1 text-sm text-ink-muted">Manage your portfolio</p>
          </div>
          <Link to="/" className="inline-flex min-h-[44px] items-center rounded-lg border border-line px-3 text-sm font-semibold hover:bg-surface-raised">View portfolio <span aria-hidden="true" className="ml-2">↗</span></Link>
        </header>
        <PublicationFeedback />
        <div className={learning ? 'min-w-0' : 'grid min-w-0 lg:grid-cols-[216px_minmax(0,1fr)]'}>
          <nav aria-label="Admin sections" className={learning ? 'border-b border-line bg-surface px-3 py-2' : 'border-b border-line bg-surface p-3 lg:border-b-0 lg:border-r lg:p-4'}>
            <div className={learning ? 'flex flex-wrap gap-1' : 'grid grid-cols-2 gap-1 sm:grid-cols-4 lg:grid-cols-1'}>
              {availableTabs.map(tab => (
                <button type="button" key={tab.id} aria-current={selected.id === tab.id ? 'true' : undefined}
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[44px] rounded-md border px-3 py-2 text-left text-sm font-semibold motion-safe:transition-colors ${selected.id === tab.id ? 'border-line-strong bg-surface-raised text-action-text' : 'border-transparent text-ink-muted hover:bg-surface-raised hover:text-ink'}`}>
                  {tab.label}
                </button>
              ))}
            </div>
          </nav>
          <section aria-labelledby="admin-section-title" className={learning ? 'min-w-0' : 'min-w-0 px-4 py-6 sm:px-6 lg:px-8'}>
            <div className={learning ? 'sr-only' : 'mb-5'}>
              <h2 id="admin-section-title" className="text-2xl font-semibold tracking-tight">{selected.label}</h2>
              <p className="mt-1 text-sm text-ink-muted">{selected.description}</p>
            </div>
            <MotionConfig reducedMotion="user"><div key={selected.id}>
              {selected.id === 'skills' && <SkillsTab />}
              {selected.id === 'project-types' && <ProjectTypesTab />}
              {selected.id === 'projects' && <ProjectsTab />}
              {selected.id === 'experiences' && <ExperiencesTab />}
              {selected.id === 'contacts' && <ContactsTab />}
              {selected.id === 'settings' && <Settings />}
              {learning && <Suspense fallback={<State kind="loading" title="Loading learning workspace" />}><LearningManagementPanel /></Suspense>}
            </div></MotionConfig>
          </section>
        </div>
      </div>
    </div>
  );
}
