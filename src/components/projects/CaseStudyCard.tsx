import { Link } from 'react-router-dom';
import type { CaseStudy } from '../../types/caseStudy';
import { caseStudyPath } from '../../utils/projectPresentation';
import { Tag } from '../ui/Tag';

export function CaseStudyCard({ study }: { study: CaseStudy }) {
  return (
    <article className="flex min-w-0 flex-col rounded-xl border border-line bg-surface p-5 sm:p-7">
      <p className="font-mono text-xs font-semibold text-action-text">{study.domain}</p>
      <h3 className="mt-3 text-2xl font-semibold tracking-tight text-ink"><Link to={caseStudyPath(study)} className="rounded hover:underline">{study.title}</Link></h3>
      <p className="mt-3 flex-1 leading-relaxed text-ink-muted">{study.summary}</p>
      <ul aria-label="Technology stack" className="mt-5 flex flex-wrap gap-2">{study.stack.slice(0, 5).map(tech => <li key={tech}><Tag>{tech}</Tag></li>)}</ul>
      <div className="mt-5 rounded-lg border border-line bg-canvas p-3 text-xs leading-6 text-ink-muted">
        {study.architecture.map((stage, index) => <span key={stage.title}>{index > 0 && <span aria-hidden="true"> → </span>}{stage.title}</span>)}
      </div>
      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1">
        <Link to={caseStudyPath(study)} aria-label={`Read ${study.title} case study`} className="inline-flex min-h-[44px] items-center text-sm font-semibold text-action-text underline underline-offset-4">Read case study →</Link>
        {study.sources.filter(source => source.href === 'https://tradestacks.dev/').map(source => <a key={source.href} href={source.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center text-sm font-semibold text-action-text underline underline-offset-4">Visit TradeStacks ↗</a>)}
      </div>
    </article>
  );
}
