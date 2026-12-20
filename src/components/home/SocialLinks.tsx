import { Link } from 'react-router-dom';
import type { Settings } from '../../types';
import { getSocialProfiles } from '../../utils/homePresentation';

export function SocialLinks(links: Partial<Settings['socialLinks']>) {
  const profiles = getSocialProfiles({github: links.github ?? '', linkedin: links.linkedin ?? '', twitter: links.twitter ?? ''});
  return (
    <section aria-labelledby="contact-cta" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 rounded-2xl border border-line bg-surface p-6 sm:p-9 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 id="contact-cta" className="text-2xl font-semibold text-ink sm:text-3xl">Let's talk backend engineering.</h2>
          <p className="mt-2 max-w-lg text-ink-muted">Discuss roles, systems and technical opportunities.</p>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
            {profiles.map(profile => <a key={profile.label} href={profile.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center text-sm font-semibold text-action-text underline underline-offset-4">{profile.label} ↗</a>)}
          </div>
        </div>
        <Link to="/contact" className="button-primary shrink-0 self-start md:self-center">Contact Vishal</Link>
      </div>
    </section>
  );
}
