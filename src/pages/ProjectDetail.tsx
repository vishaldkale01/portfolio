import { Link, useParams } from 'react-router-dom';
import type { Project } from '../types';
import { useHomeResource } from '../hooks/useHomeResource';
import { findPublicProject, formatProjectDate, projectLinks, projectTypeLabel, safeExternalUrl } from '../utils/projectPresentation';
import { State } from '../components/ui/State';
import { Tag } from '../components/ui/Tag';
import NotFound from './NotFound';

export default function ProjectDetail() {
  const { projectId } = useParams();
  const { state, retry } = useHomeResource<Project[]>('/projects');
  if (state.status === 'loading') return <div className="mx-auto max-w-3xl py-12"><State kind="loading" title="Loading project" /></div>;
  if (state.status === 'error') return <div className="mx-auto max-w-3xl py-12"><State kind="error" title="Unable to load project" onRetry={retry} /><Link to="/projects" className="button-secondary mt-5">All projects</Link></div>;
  const project = findPublicProject(state.data, projectId);
  if (!project) return <NotFound />;
  const start = formatProjectDate(project.startDate);
  const end = formatProjectDate(project.endDate);
  const links = projectLinks(project);
  return (
    <article className="mx-auto max-w-3xl space-y-8 py-5 sm:py-10">
      <nav aria-label="Project breadcrumb"><Link to="/projects" className="inline-flex min-h-[44px] items-center text-sm font-semibold text-action-text underline underline-offset-4">← Projects</Link></nav>
      <header className="border-b border-line pb-7">
        <div className="flex flex-wrap gap-2">{project.isCurrentProject && <Tag tone="success">Current project</Tag>}{project.projectTypes.map(type => <Tag key={type} tone="info">{projectTypeLabel(project,type)}</Tag>)}</div>
        <h1 className="mt-4 break-words text-4xl font-bold tracking-tight text-ink sm:text-5xl">{project.title}</h1>
        {start && <p className="mt-3 text-sm text-ink-muted">{start}{project.isCurrentProject ? ' – Present' : end ? ' – ' + end : ''}</p>}
      </header>
      {safeExternalUrl(project.imageUrl)&&<img src={safeExternalUrl(project.imageUrl)} alt={project.title} loading="lazy" decoding="async" className="max-h-96 w-full rounded-xl object-cover"/>}
      <section aria-labelledby="overview-title">
        <h2 id="overview-title" className="text-2xl font-semibold text-ink">Project overview</h2>
        <p className="mt-4 whitespace-pre-line break-words leading-relaxed text-ink-muted">{project.description}</p>
      </section>
      <section aria-labelledby="stack-title">
        <h2 id="stack-title" className="text-2xl font-semibold text-ink">Technology stack</h2>
        <ul className="mt-4 flex flex-wrap gap-2">{project.techStack.map((tech, index) => <li key={index}><Tag>{tech}</Tag></li>)}</ul>
      </section>
      {([['problem','Problem & context'],['architecture','Architecture'],['decisions','Design decisions & trade-offs'],['results','Documented results'],['limitations','Limitations']] as const).map(([key,label])=>project.caseStudy?.[key]?.trim()&&<section key={key} aria-labelledby={`case-${key}`} className="border-t border-line pt-6"><h2 id={`case-${key}`} className="text-2xl font-semibold text-ink">{label}</h2><p className="mt-4 whitespace-pre-line break-words leading-relaxed text-ink-muted">{project.caseStudy[key]}</p></section>)}
      {links.length > 0 && <section aria-labelledby="project-links"><h2 id="project-links" className="text-2xl font-semibold text-ink">Project links</h2><div className="mt-4 flex flex-wrap gap-3">{links.map(link => <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer" className="button-secondary">{link.label} ↗</a>)}</div></section>}
      <Link to="/projects" className="button-secondary">All projects</Link>
    </article>
  );
}
