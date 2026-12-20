export type AdminTabId = 'project-types' | 'skills' | 'projects' | 'experiences' | 'contacts' | 'settings' | 'learning';

export interface AdminTab {
  id: AdminTabId;
  label: string;
  description: string;
}
