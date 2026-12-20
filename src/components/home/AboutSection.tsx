import { Link } from 'react-router-dom';

export function AboutSection() {
  return (
    <section aria-labelledby="about-title" className="mx-auto grid max-w-7xl gap-5 px-4 py-12 sm:px-6 md:grid-cols-[1fr_1.5fr] lg:px-8">
      <div>
        <h2 id="about-title" className="section-title">About me</h2>
        <p className="mt-2 text-sm text-ink-muted">Solo developer · Backend engineering</p>
      </div>
      <div className="space-y-4 text-base leading-relaxed text-ink-muted">
        <p>I build software where reliability matters: real-time trading infrastructure, broker integrations, event-driven backends and data access. My focus is on the path from architecture to execution, including risk management and backend security.</p>
        <Link to="/experience" className="inline-flex min-h-[44px] items-center font-semibold text-action-text underline underline-offset-4">View professional experience <span aria-hidden="true" className="ml-2">→</span></Link>
      </div>
    </section>
  );
}
