import type { HeroCopy, SocialProfile } from '../types/home';
import type { Settings, Skill } from '../types';

const legacyHero: HeroCopy = {
  title: 'Welcome to My Portfolio',
  subtitle: 'Full Stack Developer',
  description: 'I build modern web applications with cutting-edge technologies',
};

export const engineeringHero: HeroCopy = {
  title: 'Backend systems built for real-time workloads.',
  subtitle: 'Vishal Kale · Backend & trading infrastructure',
  description: 'I design and build algorithmic trading infrastructure in Python and event-driven Node.js services, from live market data and simulated execution to resilient APIs and data pipelines.',
};

// Migrate only the original untouched presentation defaults. Admin custom copy wins.
export function resolveHero(homePage?: HeroCopy): HeroCopy {
  if (!homePage) return engineeringHero;
  return {
    title: !homePage.title || homePage.title === legacyHero.title ? engineeringHero.title : homePage.title,
    subtitle: !homePage.subtitle || homePage.subtitle === legacyHero.subtitle ? engineeringHero.subtitle : homePage.subtitle,
    description: !homePage.description || homePage.description === legacyHero.description ? engineeringHero.description : homePage.description,
  };
}

export function getSocialProfiles(links?: Settings['socialLinks']): SocialProfile[] {
  if (!links) return [];
  return ([
    ['GitHub', links.github], ['LinkedIn', links.linkedin], ['Twitter', links.twitter],
  ] as const).flatMap(([label, href]) => {
    try {
      const url = new URL(href);
      return url.protocol === 'https:' || url.protocol === 'http:' ? [{ label, href: url.href }] : [];
    } catch { return []; }
  });
}

export function groupSkills(skills: Skill[]): Record<string, Skill[]> {
  const categories: Record<string, Skill[]> = Object.create(null);
  const seen = new Set<string>();
  for (const skill of skills) {
    const category = skill.category?.trim() || 'Other';
    const name = skill.name.trim();
    if (!name) continue;
    const key = JSON.stringify([category.toLowerCase(), name.toLowerCase()]);
    if (!seen.has(key)) {
      seen.add(key);
      (categories[category] ??= []).push(skill);
    }
  }
  return categories;
}
