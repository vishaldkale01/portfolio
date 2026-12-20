import { useEffect, useMemo } from 'react';
import type { Skill, Project, Experience, Settings } from '../types';
import { useHomeResource } from '../hooks/useHomeResource';
import { HeroSection, TechStackSection, CurrentWorkSection, SocialLinks } from '../components/home';
import { SectionFeedback } from '../components/home/SectionFeedback';
import { AboutSection } from '../components/home/AboutSection';
import { groupSkills, resolveHero } from '../utils/homePresentation';
import { isPublicProject } from '../utils/projectPresentation';

export function Home() {
  const skills = useHomeResource<Skill[]>('/skills');
  const projects = useHomeResource<Project[]>('/projects');
  const experiences = useHomeResource<Experience[]>('/experiences');
  const { state: settingsState, retry: retrySettings, replace: replaceSettings } = useHomeResource<Settings>('/settings');

  useEffect(() => {
    const handleSettingsUpdate = (event: Event) => {
      replaceSettings((event as CustomEvent<Settings>).detail);
    };
    window.addEventListener('settings:updated', handleSettingsUpdate);
    return () => window.removeEventListener('settings:updated', handleSettingsUpdate);
  }, [replaceSettings]);

  const settings = settingsState.status === 'success' ? settingsState.data : undefined;
  const skillsByCategory = useMemo(() => {
    if (skills.state.status !== 'success') return {};
    return groupSkills(skills.state.data);
  }, [skills.state]);

  // A content request can resolve before the visibility settings do. Do not
  // expose a section until the server's existing visibility preference is known.
  const showSkills = settings?.visibility?.showSkills === true;
  const showProjects = settings?.visibility?.showProjects === true;
  const showExperiences = settings?.visibility?.showExperiences === true;
  const projectData = showProjects && projects.state.status === 'success' ? projects.state.data.filter(isPublicProject) : [];
  const experienceData = showExperiences && experiences.state.status === 'success' ? experiences.state.data : [];

  const projectFeedback = showProjects && projects.state.status !== 'success'
    ? <SectionFeedback label="Projects" status={projects.state.status} retry={projects.retry} />
    : showProjects && !projectData.some((project) => project.isCurrentProject || project.featured===true)
      ? <SectionFeedback label="Projects" status="empty">No current or featured projects to display.</SectionFeedback>
      : undefined;
  const experienceFeedback = showExperiences && experiences.state.status !== 'success'
    ? <SectionFeedback label="Experience" status={experiences.state.status} retry={experiences.retry} />
    : showExperiences && !experienceData.some((experience) => experience.isCurrentRole)
      ? <SectionFeedback label="Experience" status="empty">No current experience to display.</SectionFeedback>
      : undefined;

  const hero = resolveHero(settings?.homePage);

  return (
    <div>
      <HeroSection title={hero.title} subtitle={hero.subtitle} description={hero.description} />
      {settingsState.status !== 'success' && (
        <div className="section-shell py-4">
          <SectionFeedback label="Portfolio settings" status={settingsState.status} retry={retrySettings} />
        </div>
      )}
      <AboutSection />
      <CurrentWorkSection showProjects={showProjects} showExperiences={showExperiences} projects={projectData} experiences={experienceData} projectFeedback={projectFeedback} experienceFeedback={experienceFeedback} />
      {showSkills && (skills.state.status === 'success' && Object.keys(skillsByCategory).length > 0 ? (
        <TechStackSection skillsByCategory={skillsByCategory} />
      ) : (
        <div className="section-shell py-4">
          <SectionFeedback label="Skills" status={skills.state.status === 'success' ? 'empty' : skills.state.status} retry={skills.retry} />
        </div>
      ))}
      <SocialLinks {...settings?.socialLinks} />
    </div>
  );
}
