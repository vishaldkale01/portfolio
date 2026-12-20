import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useAdmin } from '../context/AdminContext';
import { learningNavigationLink, primaryNavigationLinks } from '../constants/navigation';
import type { Settings } from '../types';

export function Navbar({ settings }: { settings?: Settings }) {
  const { theme, toggleTheme } = useTheme();
  const { isAuthenticated, logout } = useAdmin();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const navLinks = [
    ...primaryNavigationLinks.filter(link => link.path !== '/contact'),
    ...(settings?.visibility?.showLearning !== false ? [learningNavigationLink] : []),
    ...primaryNavigationLinks.filter(link => link.path === '/contact'),
    ...(isAuthenticated && settings?.visibility?.showAdmin !== false ? [{ path: '/admin/dashboard', label: 'Admin' }] : []),
  ];

  useEffect(() => { setIsMenuOpen(false); }, [location.pathname]);
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 1024px)');
    const closeOnResize = () => { if (wide.matches) setIsMenuOpen(false); };
    wide.addEventListener('change', closeOnResize);
    return () => wide.removeEventListener('change', closeOnResize);
  }, []);
  useEffect(() => {
    if (!isMenuOpen) return;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setIsMenuOpen(false);
        menuButton.current?.focus();
      }
    };
    document.addEventListener('keydown', onEscape);
    return () => document.removeEventListener('keydown', onEscape);
  }, [isMenuOpen]);

  const accountAction = () => {
    setIsMenuOpen(false);
    if (isAuthenticated) { logout(); navigate('/'); }
    else navigate('/admin/login');
  };
  const themeControl = (
    <button type="button" onClick={toggleTheme} className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-line-strong text-ink hover:bg-surface-raised"
      aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>
      <span aria-hidden="true" className="text-xl leading-none">{theme === 'dark' ? '☀' : '☾'}</span>
    </button>
  );
  const accountControl = (
    <button type="button" onClick={accountAction} className="button-secondary text-sm">{isAuthenticated ? 'Logout' : 'Admin login'}</button>
  );
  const renderLinks = (mobile: boolean) => navLinks.map(link => (
    <NavLink key={link.path} to={link.path} end={link.path === '/'} onClick={() => {
      if (mobile) {
        setIsMenuOpen(false);
        if (location.pathname === link.path) menuButton.current?.focus();
      }
    }}
      className={({ isActive }) => `flex min-h-[44px] items-center rounded-lg px-3 text-sm font-semibold motion-safe:transition-colors ${isActive ? 'bg-surface-raised text-action-text underline decoration-2 underline-offset-4' : 'text-ink-muted hover:bg-surface-raised hover:text-ink'}`}>
      {link.label}
    </NavLink>
  ));

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-surface">
      <nav aria-label="Primary navigation" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex min-h-[64px] items-center justify-between gap-3">
          <Link to="/" className="flex min-h-[44px] min-w-0 items-center gap-3 rounded-md" onClick={() => setIsMenuOpen(false)}>
            <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-action font-mono text-sm font-bold text-action-on">VK</span>
            <span className="min-w-0">
              <span className="block truncate text-base font-bold text-ink">Vishal Kale</span>
              <span className="block truncate text-xs text-ink-muted">Backend engineer</span>
            </span>
          </Link>
          <div className="hidden items-center gap-1 lg:flex">{renderLinks(false)}</div>
          <div className="hidden items-center gap-2 lg:flex">{themeControl}{accountControl}</div>
          <div className="flex shrink-0 items-center gap-2 lg:hidden">
            {themeControl}
            <button ref={menuButton} type="button" onClick={() => setIsMenuOpen(value => !value)}
              aria-label={isMenuOpen ? 'Close menu' : 'Open menu'} aria-expanded={isMenuOpen} aria-controls="mobile-menu"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-line-strong text-ink hover:bg-surface-raised">
              <span aria-hidden="true" className="text-xl">{isMenuOpen ? '×' : '☰'}</span>
            </button>
          </div>
        </div>
        <div id="mobile-menu" hidden={!isMenuOpen} className="max-h-[calc(100dvh-64px)] overflow-y-auto border-t border-line pb-4 pt-3 lg:hidden">
          <div className="grid gap-1">{renderLinks(true)}</div>
          <div className="mt-3 border-t border-line pt-3">{accountControl}</div>
        </div>
      </nav>
    </header>
  );
}
