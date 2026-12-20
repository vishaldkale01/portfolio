import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { Project, Experience } from '../../types';
import { Tag } from '../ui/Tag';
import { projectPath, projectTypeLabel, isFeaturedProject } from '../../utils/projectPresentation';
import { EngineeringHighlights } from './EngineeringHighlights';

interface CurrentWorkSectionProps {
  projects: Project[];
  experiences: Experience[];
  showProjects: boolean;
  showExperiences: boolean;
  projectFeedback?: ReactNode;
  experienceFeedback?: ReactNode;
}

export function CurrentWorkSection({ projects, experiences, showProjects, showExperiences, projectFeedback, experienceFeedback }: CurrentWorkSectionProps) {
  const currentExperiences = experiences.filter(exp => exp.isCurrentRole);
  const currentProjects = projects.filter(p => p.isCurrentProject || isFeaturedProject(p));
  return (
    <>
      {showProjects && <section aria-labelledby="projects-title" id="projects" className="border-y border-line bg-canvas">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <h2 id="projects-title" className="section-title">Featured engineering work</h2>
            <Link to="/projects" className="inline-flex min-h-[44px] items-center text-sm font-semibold text-action-text underline underline-offset-4">All projects →</Link>
          </div>
          <EngineeringHighlights />
          <h3 className="mb-4 mt-8 text-lg font-semibold text-ink">Current & featured portfolio projects</h3>
          {projectFeedback || <div className="grid gap-3 md:grid-cols-2">
            {currentProjects.map(project => <article key={project._id ?? project.title} className="rounded-xl border border-line bg-surface p-5">
              <h4 className="text-lg font-semibold text-ink">{projectPath(project) ? <Link to={projectPath(project)!} className="hover:text-action-text hover:underline">{project.title}</Link> : project.title}</h4>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{project.description}</p>
              <div className="mt-4 flex flex-wrap gap-2">{project.projectTypes.map(type => <Tag key={type} tone="info">{projectTypeLabel(project,type)}</Tag>)}{project.techStack.map((tech, i) => <Tag key={`${tech}-${i}`}>{tech}</Tag>)}</div>
            </article>)}
          </div>}
        </div>
      </section>}
      {showExperiences && <section aria-labelledby="experience-title" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <h2 id="experience-title" className="section-title">Professional experience</h2>
          <Link to="/experience" className="inline-flex min-h-[44px] items-center text-sm font-semibold text-action-text underline underline-offset-4">Full experience →</Link>
        </div>
        {experienceFeedback || <div className="space-y-4">
          {currentExperiences.map(experience => <article key={experience._id ?? experience.company} className="grid gap-5 rounded-xl border border-line bg-surface p-5 md:grid-cols-[1fr_2fr] sm:p-7">
            <div>
              <Tag tone="success">Current role</Tag>
              <h3 className="mt-3 text-xl font-semibold text-ink">{experience.role}</h3>
              <p className="mt-1 font-medium text-action-text">{experience.company}</p>
            </div>
            <div className="min-w-0 space-y-4 text-sm leading-relaxed text-ink-muted">
              <p>{experience.description}</p>
              <ul className="list-disc space-y-2 pl-5">{experience.responsibilities.map((responsibility, index) => <li key={index}>{responsibility}</li>)}</ul>
              <div className="flex flex-wrap gap-2">{experience.technologies.map((tech, index) => <Tag key={index}>{tech}</Tag>)}</div>
            </div>
          </article>)}
        </div>}
      </section>}
    </>
  );
}
