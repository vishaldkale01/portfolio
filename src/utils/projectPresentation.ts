import type { Project } from '../types';
import type { CaseStudy } from '../types/caseStudy';

export const baseProjectFilters = ['all', 'backend', 'frontend', 'fullstack', 'ai', 'mobile'] as const;

export function isPublicProject(project: Project): boolean {
  return project.isPublic !== false && project.isVisible !== false;
}

export function projectPath(project: Project): string | undefined {
  return project._id ? '/projects/' + encodeURIComponent(project._id) : undefined;
}

export function caseStudyPath(study: CaseStudy): string {
  return '/projects/case-studies/' + encodeURIComponent(study.slug);
}

export function getProjectFilters(projects: readonly Project[]): string[] {
  return [...new Set([...baseProjectFilters, ...projects.filter(isPublicProject).flatMap(p => p.projectTypes)])];
}

export function filterProjects(projects: readonly Project[], filter: string): Project[] {
  return projects.filter(p => isPublicProject(p) && (filter === 'all' || p.projectTypes.includes(filter as Project['projectTypes'][number])));
}

export function findPublicProject(projects: readonly Project[], id: string | undefined): Project | undefined {
  return id ? projects.find(project => isPublicProject(project) && project._id === id) : undefined;
}

export function safeExternalUrl(...values: (string | undefined)[]): string | undefined {
  for (const value of values) {
    if (!value) continue;
    try {
      const url = new URL(value);
      if (url.protocol === 'https:' || url.protocol === 'http:') return url.href;
    } catch { /* Invalid or relative URL. */ }
  }
  return undefined;
}

export function projectLinks(project: Project) {
  return [
    { label: 'View code', href: safeExternalUrl(project.githubUrl, project.githubLink) },
    { label: 'Live demo', href: safeExternalUrl(project.liveUrl, project.demoLink) },
  ].filter((link): link is { label: string; href: string } => Boolean(link.href));
}

export function formatProjectDate(value: Date | string | undefined): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(date) : undefined;
}

export function projectTypeLabel(project:Project,key:string){return project.projectTypeLabels?.find(t=>t.key===key)?.label??key;}
export function isFeaturedProject(project:Project){return isPublicProject(project)&&project.featured===true;}
