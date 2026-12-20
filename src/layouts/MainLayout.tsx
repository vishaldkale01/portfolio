import { useEffect, useRef, type PropsWithChildren } from 'react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { useLocation, useNavigationType } from 'react-router-dom';
import { ChatBotComponent } from '../components/ChatBot/ChatBotComponent';
import { useHomeResource } from '../hooks/useHomeResource';
import type { Settings } from '../types';

export function MainLayout({ children }: PropsWithChildren) {
  const location = useLocation();
  const navigationType = useNavigationType();
  const main = useRef<HTMLElement>(null);
  const previousPath = useRef(location.pathname);
  const { state, replace } = useHomeResource<Settings>('/settings');
  const settings = state.status === 'success' ? state.data : undefined;

  useEffect(() => {
    const handleUpdate = (event: Event) => replace((event as CustomEvent<Settings>).detail);
    window.addEventListener('settings:updated', handleUpdate);
    return () => window.removeEventListener('settings:updated', handleUpdate);
  }, [replace]);

  useEffect(() => {
    if (previousPath.current === location.pathname) return;
    previousPath.current = location.pathname;
    if (!location.hash) {
      main.current?.focus({ preventScroll: true });
      if (navigationType !== 'POP') window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [location.pathname, location.hash, navigationType]);

  const workspace = location.pathname.startsWith('/admin/dashboard') || location.pathname.startsWith('/task');
  const home = location.pathname === '/';
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-md focus:bg-surface focus:px-4 focus:py-2 focus:text-ink">
        Skip to main content
      </a>
      <Navbar settings={settings} />
      <main ref={main} id="main-content" tabIndex={-1}
        className={`relative mx-auto w-full flex-1 scroll-mt-24 ${workspace || home ? '' : 'px-4 py-8 sm:px-6 lg:px-8'}`}>
        {children}
      </main>
      {!workspace && <Footer settings={settings} />}
      <ChatBotComponent />
    </div>
  );
}
