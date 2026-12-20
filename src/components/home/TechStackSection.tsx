import type { Skill } from '../../types';
import { Card } from '../ui/Card';
import { Tag } from '../ui/Tag';

export function TechStackSection({ skillsByCategory }: { skillsByCategory: Record<string, Skill[]> }) {
  if (Object.keys(skillsByCategory).length === 0) return null;
  return (
    <section aria-labelledby="skills-title" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h2 id="skills-title" className="section-title">Technical toolkit</h2>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Object.entries(skillsByCategory).map(([category, skills]) => (
          <Card key={category} className="min-w-0">
            <h3 className="mb-4 text-base font-semibold text-ink">{category}</h3>
            <ul className="flex flex-wrap gap-2" aria-label={category}>
              {skills.map(skill => <li key={skill._id ?? skill.name}><Tag>{skill.name}</Tag></li>)}
            </ul>
          </Card>
        ))}
      </div>
    </section>
  );
}
