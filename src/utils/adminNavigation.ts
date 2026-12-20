import type { AdminTab, AdminTabId } from '../types/admin';

const tabs: AdminTab[] = [
  { id: 'skills', label: 'Skills', description: 'Manage your technical skills and proficiency.' },
  { id: 'projects', label: 'Projects', description: 'Manage the projects displayed on your portfolio.' },
  { id: 'project-types', label: 'Project types', description: 'Manage project categories for the current session.' },
  { id: 'experiences', label: 'Experience', description: 'Maintain roles, responsibilities and employment history.' },
  { id: 'contacts', label: 'Inbox', description: 'Review contact messages and send replies.' },
  { id: 'settings', label: 'Settings', description: 'Manage portfolio content, visibility and account preferences.' },
  { id: 'learning', label: 'Learning', description: 'Open your existing learning workspace.' },
];

export function getAdminTabs(showSettings: boolean, showLearning: boolean) {
  return tabs.filter(tab => (tab.id !== 'settings' || showSettings) && (tab.id !== 'learning' || showLearning));
}

export function resolveAdminTab(active: AdminTabId, available: AdminTab[]): AdminTab {
  return available.find(tab => tab.id === active) ?? available[0] ?? tabs[0];
}
