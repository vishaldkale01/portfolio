import type {AdminIconName} from '../../../types/admin';
import {Icon} from './Icon';
export function StatCard({label,value,detail,icon,onClick}:{label:string;value:number;detail:string;icon:AdminIconName;onClick:()=>void}){
  return <button type="button" onClick={onClick} className="min-w-0 rounded-xl border border-line bg-surface p-4 text-left hover:border-line-strong">
    <div className="flex items-center justify-between gap-2">
      <span className="text-sm font-medium text-ink-muted">{label}</span>
      <span className="rounded-lg bg-surface-raised p-2 text-action-text"><Icon name={icon}/></span>
    </div>
    <div className="mt-3 font-mono text-3xl font-medium tabular-nums text-ink">{value}</div>
    <p className="mt-1 text-xs text-ink-muted">{detail}</p>
  </button>;
}
