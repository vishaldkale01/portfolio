import type { Theme } from '../types/designSystem';

export function resolveTheme(saved: unknown, prefersDark: boolean): Theme {
  return saved === 'light' || saved === 'dark' ? saved : prefersDark ? 'dark' : 'light';
}

export function getInitialTheme(): Theme {
  let saved: string | null = null;
  try { saved = window.localStorage.getItem('theme'); } catch { /* Storage may be blocked. */ }
  return resolveTheme(saved, window.matchMedia('(prefers-color-scheme: dark)').matches);
}
