import {Link} from 'react-router-dom';
import type {Publication} from '../../../hooks/usePublication';
import {useTheme} from '../../../context/ThemeContext';
import {Icon} from './Icon';
import {StatusPill} from './StatusPill';

export function Topbar({page,publication,onSearch,onMenu,onLogout,onPortfolio}:{page:string;publication:Publication;onSearch:()=>void;onMenu:()=>void;onLogout:()=>void;onPortfolio?:()=>void}){
  const {theme,toggleTheme}=useTheme();
  const iconButton='grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-line text-ink-muted hover:text-ink hover:bg-surface-raised';
  return <header className="sticky top-0 z-30 border-b border-line bg-surface">
    <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-5">
      <div className="flex min-w-0 items-center gap-2">
        <button type="button" className={`${iconButton} lg:hidden`} aria-label="Open workspace navigation" onClick={onMenu}><Icon name="menu"/></button>
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm">
          <span className="hidden text-ink-muted xl:inline">Workspace</span><Icon name="chevron" className="hidden h-4 w-4 xl:block"/><span aria-current="page" className="font-semibold">{page}</span>
        </nav>
      </div>
      <div className="flex min-w-0 items-center gap-2">
        <button type="button" aria-label="Open command palette (Ctrl+K)" onClick={onSearch} className="flex h-11 min-w-11 items-center justify-center gap-2 rounded-lg border border-line bg-canvas px-2.5 text-sm text-ink-muted hover:border-line-strong"><Icon name="search"/><span className="hidden xl:inline">Search or run a command</span><kbd className="hidden rounded border border-line px-1 font-mono text-[10px] xl:inline">Ctrl K</kbd></button>
        <div className="hidden xl:block"><StatusPill publication={publication}/></div>
        <Link to="/" onClick={e=>{if(onPortfolio){e.preventDefault();onPortfolio();}}} className="hidden h-11 items-center gap-2 rounded-lg border border-line px-3 text-sm font-medium hover:bg-surface-raised sm:inline-flex"><Icon name="external"/> <span className="hidden md:inline">Portfolio</span><span className="sr-only md:hidden">View portfolio</span></Link>
        <button type="button" aria-label={theme==='dark'?'Switch to light theme':'Switch to dark theme'} onClick={toggleTheme} className={iconButton}><Icon name={theme==='dark'?'sun':'moon'}/></button>
        <button type="button" aria-label="Logout" onClick={onLogout} className={`${iconButton} hidden sm:grid`}><Icon name="logout"/></button>
      </div>
    </div>
    <div className="border-t border-line px-3 py-2 xl:hidden"><StatusPill publication={publication}/></div>
  </header>;
}
