import { useEffect, useMemo } from 'react';
import type { Skill, Project, Experience, Settings } from '../types';
import { useHomeResource } from '../hooks/useHomeResource';
import { HeroSection, TechStackSection, CurrentWorkSection, SocialLinks } from '../components/home';
import { SectionFeedback } from '../components/home/SectionFeedback';

const defaultHero = {
  title: 'Welcome to My Portfolio',
  subtitle: 'Full Stack Developer',
  description: 'I build modern web applications with cutting-edge technologies'
};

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
    return skills.state.data.reduce<Record<string, Skill[]>>((groups, skill) => {
      const category = skill.category || 'Other';
      (groups[category] ||= []).push(skill);
      return groups;
    }, {});
  }, [skills.state]);

  // A content request can resolve before the visibility settings do. Do not
  // expose a section until the server's existing visibility preference is known.
  const showSkills = settings?.visibility?.showSkills === true;
  const showProjects = settings?.visibility?.showProjects === true;
  const showExperiences = settings?.visibility?.showExperiences === true;
  const projectData = showProjects && projects.state.status === 'success' ? projects.state.data : [];
  const experienceData = showExperiences && experiences.state.status === 'success' ? experiences.state.data : [];

  const projectFeedback = showProjects && projects.state.status !== 'success'
    ? <SectionFeedback label="Projects" status={projects.state.status} retry={projects.retry} />
    : showProjects && !projectData.some((project) => project.isCurrentProject)
      ? <SectionFeedback label="Projects" status="empty">No current projects to display.</SectionFeedback>
      : undefined;
  const experienceFeedback = showExperiences && experiences.state.status !== 'success'
    ? <SectionFeedback label="Experience" status={experiences.state.status} retry={experiences.retry} />
    : showExperiences && !experienceData.some((experience) => experience.isCurrentRole)
      ? <SectionFeedback label="Experience" status="empty">No current experience to display.</SectionFeedback>
      : undefined;

  const hero = settings?.homePage || defaultHero;

  return (
    <div className="min-h-screen neural-bg">
      <HeroSection title={hero.title} subtitle={hero.subtitle} description={hero.description} />
      {settingsState.status !== 'success' && (
        <div className="section-shell py-4">
          <SectionFeedback label="Portfolio settings" status={settingsState.status} retry={retrySettings} />
        </div>
      )}
      {showSkills && (skills.state.status === 'success' && Object.keys(skillsByCategory).length > 0 ? (
        <TechStackSection skillsByCategory={skillsByCategory} />
      ) : (
        <div className="section-shell py-4">
          <SectionFeedback label="Skills" status={skills.state.status === 'success' ? 'empty' : skills.state.status} retry={skills.retry} />
        </div>
      ))}
      <CurrentWorkSection projects={projectData} experiences={experienceData} projectFeedback={projectFeedback} experienceFeedback={experienceFeedback} />
      {settings?.socialLinks && <SocialLinks {...settings.socialLinks} />}
    </div>
  );
}
