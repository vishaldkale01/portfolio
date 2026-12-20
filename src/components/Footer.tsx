import { Link } from 'react-router-dom';
import type { Settings } from '../types';
import { getSocialProfiles } from '../utils/homePresentation';

export function Footer({ settings }: { settings?: Settings }) {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-8 pb-24 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div>
          <Link to="/" className="inline-block rounded font-bold text-ink">Vishal Kale</Link>
          <p className="mt-1 text-sm text-ink-muted">Backend engineering & trading infrastructure</p>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm font-semibold">
          <Link className="inline-flex min-h-[44px] items-center text-ink-muted hover:text-action-text" to="/projects">Projects</Link>
          <Link className="inline-flex min-h-[44px] items-center text-ink-muted hover:text-action-text" to="/contact">Contact</Link>
          {getSocialProfiles(settings?.socialLinks).map(profile => (
            <a key={profile.label} href={profile.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center text-ink-muted hover:text-action-text">{profile.label} ↗</a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
