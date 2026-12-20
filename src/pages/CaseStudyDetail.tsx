import { Link, useParams } from 'react-router-dom';
import { caseStudies } from '../constants/caseStudies';
import { ArchitectureFlow } from '../components/projects/ArchitectureFlow';
import { Tag } from '../components/ui/Tag';
import { caseStudyPath } from '../utils/projectPresentation';
import NotFound from './NotFound';

export default function CaseStudyDetail() {
  const { slug } = useParams();
  const study = caseStudies.find(item => item.slug === slug);
  if (!study) return <NotFound />;

  const next = caseStudies.find(item => item.slug !== slug);
  return (
    <article className="mx-auto max-w-6xl py-4 sm:py-8">
      <nav aria-label="Case study breadcrumb" className="mb-8 flex flex-wrap items-center gap-2 text-sm text-ink-muted">
        <Link to="/projects" className="inline-flex min-h-[44px] items-center font-semibold text-action-text underline underline-offset-4">← Projects</Link>
        <span aria-hidden="true">/</span><span aria-current="page">{study.title}</span>
      </nav>
      <header className="border-b border-line pb-8">
        <p className="font-mono text-xs font-semibold text-action-text sm:text-sm">{study.domain}</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-ink sm:text-5xl">{study.title}</h1>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-ink-muted">{study.summary}</p>
        <ul aria-label="Technology stack" className="mt-6 flex flex-wrap gap-2">{study.stack.map(tech => <li key={tech}><Tag>{tech}</Tag></li>)}</ul>
      </header>
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,15rem)]">
        <div className="min-w-0 space-y-10">
          <section id="problem" className="scroll-mt-24" aria-labelledby="problem-heading">
            <h2 id="problem-heading" className="text-2xl font-semibold text-ink">Problem & context</h2>
            <p className="mt-3 leading-relaxed text-ink-muted">{study.context}</p>
          </section>
          <section id="architecture" className="scroll-mt-24" aria-labelledby="architecture-heading">
            <h2 id="architecture-heading" className="text-2xl font-semibold text-ink">Architecture</h2>
            <div className="mt-4"><ArchitectureFlow stages={study.architecture} /></div>
          </section>
          <section id="decisions" className="scroll-mt-24" aria-labelledby="decisions-heading">
            <h2 id="decisions-heading" className="text-2xl font-semibold text-ink">Design decisions & trade-offs</h2>
            <div className="mt-4 space-y-3">
              {study.decisions.map(decision => <div key={decision.title} className="rounded-xl border border-line bg-surface p-5">
                <h3 className="font-semibold text-ink">{decision.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{decision.rationale}</p>
                <p className="mt-3 border-l-2 border-line-strong pl-3 text-sm leading-relaxed text-ink-muted"><span className="font-semibold text-ink">Trade-off:</span> {decision.tradeoff}</p>
              </div>)}
            </div>
          </section>
          <section id="outcomes" className="scroll-mt-24" aria-labelledby="outcomes-heading">
            <h2 id="outcomes-heading" className="text-2xl font-semibold text-ink">Documented outcomes & limitations</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-ink-muted">{study.outcomes.map(outcome => <li key={outcome}>{outcome}</li>)}</ul>
            <p className="mt-5 rounded-lg border border-line-strong bg-surface p-4 text-sm leading-relaxed text-ink-muted">{study.limitations}</p>
          </section>
          {study.sources.length > 0 && <section aria-labelledby="sources-heading">
            <h2 id="sources-heading" className="text-xl font-semibold text-ink">Sources & project links</h2>
            <ul className="mt-3 space-y-1">{study.sources.map(source => <li key={source.href}><a href={source.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center text-sm font-semibold text-action-text underline underline-offset-4">{source.label} ↗</a></li>)}</ul>
          </section>}
        </div>
        <aside className="order-first lg:order-none">
          <nav aria-label="On this page" className="rounded-xl border border-line bg-surface p-4 lg:sticky lg:top-24">
            <p className="text-sm font-semibold text-ink">On this page</p>
            <ul className="mt-2 grid grid-cols-2 gap-x-2 lg:grid-cols-1">
              {[['problem', 'Problem & context'], ['architecture', 'Architecture'], ['decisions', 'Design decisions'], ['outcomes', 'Outcomes']].map(([id, label]) => <li key={id}><a href={`#${id}`} className="inline-flex min-h-[44px] items-center text-sm text-action-text underline underline-offset-4">{label}</a></li>)}
            </ul>
          </nav>
        </aside>
      </div>
      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
        <Link to="/projects" className="button-secondary">All projects</Link>
        {next && <Link to={caseStudyPath(next)} className="button-primary">Next: {next.title} →</Link>}
      </div>
    </article>
  );
}
