import type {AdminDestination,AdminSection} from '../../../types/admin';
import {Icon} from './Icon';

export function Sidebar({items,active,collapsed=false,pending,onSelect,onCollapse}:{items:AdminDestination[];active:AdminSection;collapsed?:boolean;pending?:number;onSelect:(section:AdminSection)=>void;onCollapse?:()=>void}){
  const groups=[...new Set(items.map(item=>item.group))];
  return <div className="flex h-full min-w-0 flex-col gap-3">
    {onCollapse&&<div className="flex items-center gap-2 px-1 py-2">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-action/15 font-mono font-bold text-action-text" aria-hidden="true">VK</span>
      {!collapsed&&<div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">Portfolio admin</p><p className="text-xs text-ink-muted">Vishal Kale</p></div>}
      <button type="button" onClick={onCollapse} aria-label={collapsed?'Expand sidebar':'Collapse sidebar'} aria-expanded={!collapsed} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-ink-muted hover:bg-surface-raised"><Icon name="collapse"/></button>
    </div>}
    <nav aria-label="Admin sections" className="space-y-3">
      {groups.map(group=><div key={group}>
        {group&&!collapsed&&<p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-widest text-ink-muted">{group}</p>}
        <div className="space-y-1">
          {items.filter(item=>item.group===group).map(item=><button key={item.id} type="button" title={collapsed?item.label:undefined} aria-label={item.id==='contacts'&&pending?item.label+' ('+pending+' unread)':item.label} aria-current={active===item.id?'page':undefined} onClick={()=>onSelect(item.id)} className={`flex min-h-11 w-full items-center gap-3 rounded-lg border px-2.5 text-left text-sm font-medium ${active===item.id?'border-action/30 bg-action/10 text-action-text':'border-transparent text-ink-muted hover:bg-surface-raised hover:text-ink'} ${collapsed?'justify-center':''}`}>
            <Icon name={item.icon}/>
            {!collapsed&&<span className="flex-1">{item.label}</span>}
            {item.id==='contacts'&&!!pending&&!collapsed&&<span title="Unread messages" className="rounded bg-surface-raised px-1.5 py-0.5 font-mono text-xs text-action-text">{pending}</span>}
          </button>)}
        </div>
      </div>)}
    </nav>
  </div>;
}
