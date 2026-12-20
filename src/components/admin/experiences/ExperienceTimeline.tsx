import type {Experience} from '../../../types';
import {formatProjectDate} from '../../../utils/projectPresentation';
import {Button} from '../../Button';
import {Tag} from '../../ui/Tag';

export function ExperienceTimeline({items,selected,busy,canReorder,onSelect,onEdit,onDelete,onMove}:{items:Experience[];selected:Set<string>;busy:boolean;canReorder:boolean;onSelect:(id:string)=>void;onEdit:(item:Experience)=>void;onDelete:(ids:string[])=>void;onMove:(id:string,delta:-1|1)=>void}){
 return <ol aria-label="Experience timeline" className="relative space-y-4 border-l border-line-strong pl-4 sm:pl-6">
  {items.map((item,index)=>{
   const start=formatProjectDate(item.startDate)??'Unknown start',end=item.isCurrentRole?'Present':formatProjectDate(item.endDate)??'End not recorded';
   return <li key={item._id??item.company+'-'+index} className="relative min-w-0 rounded-xl border border-line bg-surface p-4 sm:p-5">
    <span aria-hidden="true" className="absolute -left-[23px] top-6 h-3 w-3 rounded-full border-2 border-canvas bg-action sm:-left-[31px]"/>
    <div className="flex flex-col items-stretch gap-3 lg:flex-row lg:items-start lg:justify-between">
     <div className="flex min-w-0 flex-1 gap-3">
      <input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-action" checked={!!item._id&&selected.has(item._id)} disabled={!item._id||busy} aria-label={'Select '+item.role+' at '+item.company} onChange={()=>item._id&&onSelect(item._id)}/>
      <div className="min-w-0 space-y-1"><p className="font-mono text-xs text-ink-muted">{start} – {end}</p><h2 className="break-words text-lg font-semibold">{item.role}</h2><p className="break-words text-sm font-semibold text-action-text">{item.company}</p><Tag tone={item.isCurrentRole?'success':'neutral'}>{item.isCurrentRole?'Current role':'Past role'}</Tag></div>
     </div>
     <div className="flex shrink-0 flex-wrap items-center gap-2">
      {canReorder&&<><Button variant="secondary" size="sm" aria-label={'Move '+item.role+' up'} disabled={busy||index===0||!item._id} onClick={()=>item._id&&onMove(item._id,-1)}>↑</Button><Button variant="secondary" size="sm" aria-label={'Move '+item.role+' down'} disabled={busy||index===items.length-1||!item._id} onClick={()=>item._id&&onMove(item._id,1)}>↓</Button></>}
      <Button variant="secondary" size="sm" disabled={busy||!item._id} onClick={()=>onEdit(item)}>Edit</Button>
      <Button variant="danger" size="sm" disabled={busy||!item._id} onClick={()=>item._id&&onDelete([item._id])}>Delete</Button>
     </div>
    </div>
    <p className="mt-3 whitespace-pre-wrap break-words text-sm text-ink-muted">{item.description}</p>
    {!!item.technologies.length&&<div className="mt-3 flex flex-wrap gap-1.5">{item.technologies.map((tech,i)=><Tag key={i}>{tech}</Tag>)}</div>}
    {!!item.responsibilities.length&&<details className="mt-3 rounded-lg border border-line px-3 py-1"><summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">Responsibilities ({item.responsibilities.length})</summary><ul className="list-disc space-y-1 pb-3 pl-5 text-sm text-ink-muted">{item.responsibilities.map((text,i)=><li key={i} className="whitespace-pre-wrap break-words">{text}</li>)}</ul></details>}
   </li>;
  })}
 </ol>;
}
