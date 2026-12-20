import { useState } from 'react';
import type { Project } from '../types';
import { useHomeResource } from '../hooks/useHomeResource';
import { caseStudies } from '../constants/caseStudies';
import { filterProjects, getProjectFilters } from '../utils/projectPresentation';
import { CaseStudyCard } from '../components/projects/CaseStudyCard';
import { ProjectCard } from '../components/projects/ProjectCard';
import { State } from '../components/ui/State';

function filterLabel(filter: string): string {
  return filter === 'ai' ? 'AI' : filter.slice(0, 1).toUpperCase() + filter.slice(1);
}

export function Projects() {
  const { state, retry } = useHomeResource<Project[]>('/projects');
  const [activeFilter, setActiveFilter] = useState('all');
  const projects = state.status === 'success' ? state.data : [];
  const filters = getProjectFilters(projects);
  const selected = filters.includes(activeFilter) ? activeFilter : 'all';
  const filtered = filterProjects(projects, selected);

  return (
    <div className="mx-auto max-w-7xl space-y-12 py-6 sm:py-10">
      <header className="max-w-3xl">
        <h1 className="text-4xl font-bold tracking-tight text-ink sm:text-5xl">Projects & case studies</h1>
        <p className="mt-4 text-base leading-relaxed text-ink-muted sm:text-lg">Architecture, design decisions and the systems behind my work — from trading research to event-driven services.</p>
      </header>
      <section aria-labelledby="case-studies-title">
        <h2 id="case-studies-title" className="text-2xl font-semibold text-ink">Engineering case studies</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {caseStudies.map(study => <CaseStudyCard key={study.slug} study={study} />)}
        </div>
      </section>
      <section aria-labelledby="catalog-title" className="border-t border-line pt-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="catalog-title" className="text-2xl font-semibold text-ink">Project catalog</h2>
            <p className="mt-1 text-sm text-ink-muted">Portfolio projects and contributions.</p>
          </div>
          {state.status === 'success' && <p role="status" className="text-sm text-ink-muted">{filtered.length} {filtered.length === 1 ? 'project' : 'projects'}</p>}
        </div>
        <div role="group" aria-label="Filter project catalog" className="mt-5 flex flex-wrap gap-2">
          {filters.map(filter => (
            <button type="button" key={filter} aria-pressed={selected === filter} onClick={() => setActiveFilter(filter)}
              className={`min-h-[44px] rounded-lg border px-3 text-sm font-semibold motion-safe:transition-colors ${selected === filter ? 'border-action bg-action text-action-on' : 'border-line-strong bg-surface text-ink hover:bg-surface-raised'}`}>{projects.flatMap(p=>p.projectTypeLabels??[]).find(t=>t.key===filter)?.label??filterLabel(filter)}</button>
          ))}
        </div>
        <div className="mt-6">
          {state.status === 'loading' ? <State kind="loading" title="Loading projects" /> :
            state.status === 'error' ? <State kind="error" title="Unable to load projects" description="The case studies above are still available." onRetry={retry} /> :
              filtered.length === 0 ? <State kind="empty" title="No matching projects" description="Choose a different project category." /> :
                <div className="grid gap-4 md:grid-cols-2">{filtered.map((project, index) => <ProjectCard key={project._id ?? index} project={project} />)}</div>}
        </div>
      </section>
    </div>
  );
}
