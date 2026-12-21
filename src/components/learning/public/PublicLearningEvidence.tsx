import type { LearningTask } from '../../../utils/learningApi';
import { safeResourceUrl } from '../../../utils/learningIssueDetail';
import { isMeaningfulPublicConcept } from '../../../utils/publicLearning';
import { State } from '../../ui/State';

function plainText(value?: string) {
  return (value ?? '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function excerpt(value?: string, limit = 420) {
  const text = plainText(value);
  if (text.length <= limit) return text;
  const boundary = text.lastIndexOf(' ', limit);
  return text.slice(0, boundary > limit * 0.7 ? boundary : limit).trimEnd() + '…';
}

export function publicConcepts(task: LearningTask) {
  const sections = [...(task.lessonSections ?? [])]
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map(section => plainText(section.title))
    .filter(isMeaningfulPublicConcept);
  return [...new Set(sections)].slice(0, 6);
}

export function PublicLearningEvidence({ task }: { task: LearningTask }) {
  const overview = excerpt(task.description);
  const objective = excerpt(task.aim, 280);
  const application = excerpt(task.projectConnection, 360);
  const concepts = publicConcepts(task);
  const resources = (task.resources ?? [])
    .map(value => ({ value: plainText(value), url: safeResourceUrl(value) }))
    .filter(item => item.value)
    .slice(0, 6);
  const hasEvidence = overview || objective || application || concepts.length || resources.length;

  if (!hasEvidence) {
    return <State kind="empty" title="Progress recorded" description="This topic is tracked in the roadmap; a public learning summary has not been added yet." />;
  }

  return <div className="space-y-6">
    {overview && <section className="space-y-2"><h2 className="text-lg font-semibold">What I learned</h2><p className="max-w-3xl text-[15px] leading-7 text-ink-muted">{overview}</p></section>}
    {objective && <section className="rounded-lg border border-line bg-surface-raised p-4"><h2 className="mb-2 font-semibold">Learning objective</h2><p className="text-sm leading-6 text-ink-muted">{objective}</p></section>}
    {!!concepts.length && <section className="border-t border-line pt-5"><h2 className="mb-3 text-lg font-semibold">Key concepts</h2><ul className="grid gap-2 sm:grid-cols-2">{concepts.map(concept => <li key={concept} className="rounded-md border border-line bg-surface-raised px-3 py-2 text-sm">{concept}</li>)}</ul></section>}
    {application && <section className="border-t border-line pt-5"><h2 className="mb-2 text-lg font-semibold">Practical application</h2><p className="max-w-3xl text-[15px] leading-7 text-ink-muted">{application}</p></section>}
    {!!resources.length && <section className="border-t border-line pt-5"><h2 className="mb-3 text-lg font-semibold">Selected resources</h2><ul className="space-y-2">{resources.map((resource, index) => <li key={resource.value + index} className="break-words text-sm">{resource.url ? <a href={resource.url} target="_blank" rel="noopener noreferrer" className="text-action-text underline">{resource.value}</a> : resource.value}</li>)}</ul></section>}
  </div>;
}
