import { Link } from 'react-router-dom';
import type { Project } from '../../types';
import { formatProjectDate, projectLinks, projectPath, projectTypeLabel } from '../../utils/projectPresentation';
import { Tag } from '../ui/Tag';

export function ProjectCard({ project }: { project: Project }) {
  const path = projectPath(project);
  const date = formatProjectDate(project.startDate);
  return (
    <article className="flex min-w-0 flex-col rounded-xl border border-line bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-2">
        {project.featured && <Tag tone="info">Featured</Tag>}
        {project.isCurrentProject && <Tag tone="success">Current project</Tag>}
        {project.projectTypes.map(type => <Tag key={type} tone="info">{projectTypeLabel(project,type)}</Tag>)}
        {date && <span className="ml-auto text-xs text-ink-muted">{date}</span>}
      </div>
      <h3 className="mt-4 break-words text-xl font-semibold tracking-tight text-ink">{path ? <Link to={path} className="rounded hover:text-action-text hover:underline">{project.title}</Link> : project.title}</h3>
      <p className="mt-3 flex-1 whitespace-pre-line break-words text-sm leading-relaxed text-ink-muted">{project.description}</p>
      <ul aria-label="Technologies" className="mt-5 flex flex-wrap gap-2">
        {project.techStack.map((tech, i) => <li key={i}><Tag>{tech}</Tag></li>)}
      </ul>
      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 border-t border-line pt-3">
        {path && <Link to={path} aria-label={`Project details: ${project.title}`} className="inline-flex min-h-[44px] items-center text-sm font-semibold text-action-text underline underline-offset-4">Project details →</Link>}
        {projectLinks(project).map(link => <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center text-sm font-semibold text-action-text underline underline-offset-4">{link.label} ↗</a>)}
      </div>
    </article>
  );
}
