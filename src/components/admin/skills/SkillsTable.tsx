import {useRef,useState} from 'react';
import type {AdminSkill} from '../../../types/adminSkills';
import {Button} from '../../Button';
import {DataTable} from '../ui/DataTable';
import {moveSkill} from '../../../utils/adminSkills';

type Props={groups:[string,AdminSkill[]][];selected:Set<string>;busy:boolean;canReorder:boolean;onSelect:(id:string)=>void;onSelectGroup:(ids:string[],checked:boolean)=>void;onEdit:(skill:AdminSkill)=>void;onQuickEdit:(skill:AdminSkill,proficiency:number)=>Promise<void>;onDelete:(ids:string[])=>void;onReorder:(category:string,ids:string[])=>void};
export function SkillsTable({groups,selected,busy,canReorder,onSelect,onSelectGroup,onEdit,onQuickEdit,onDelete,onReorder}:Props){
  const [quick,setQuick]=useState<{id:string;value:number}|null>(null);
  const drag=useRef<{category:string;id:string}|null>(null);
  return <div className="space-y-4">{groups.map(([category,skills])=>{
    const ids=skills.map(x=>x._id),all=ids.every(x=>selected.has(x));
    return <section key={category} className="overflow-hidden rounded-xl border border-line bg-surface" aria-label={category}>
      <header className="flex flex-wrap items-center gap-3 border-b border-line bg-surface-raised px-4 py-3">
        <input type="checkbox" aria-label={'Select all '+category+' skills'} checked={all} disabled={busy} onChange={e=>onSelectGroup(ids,e.target.checked)} className="h-4 w-4 accent-action"/>
        <h2 className="font-semibold">{category}</h2><span className="font-mono text-xs text-ink-muted">{skills.length} skills</span>
      </header>
      <DataTable label={category+" skills"} headers={["Select","Skill","Proficiency","Actions"]}>{skills.map((skill,index)=><div role="row" key={skill._id} onDragOver={e=>{if(canReorder&&drag.current?.category===category)e.preventDefault();}} onDrop={e=>{e.preventDefault();const item=drag.current;drag.current=null;if(canReorder&&item?.category===category&&item.id!==skill._id)onReorder(category,moveSkill(ids,item.id,skill._id));}}
        className="grid grid-cols-[2rem_minmax(0,1fr)] items-center gap-2 px-4 py-3 sm:grid-cols-[2rem_minmax(0,1fr)_minmax(100px,1fr)_220px] sm:gap-3">
        <div role="cell"><input type="checkbox" aria-label={'Select '+skill.name} checked={selected.has(skill._id)} disabled={busy} onChange={()=>onSelect(skill._id)} className="h-4 w-4 accent-action"/></div>
        <div role="cell" className="flex min-w-0 items-center gap-2">
          {canReorder&&<span title="Drag to reorder" aria-hidden="true" draggable={!busy} onDragStart={e=>{drag.current={category,id:skill._id};e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',skill._id);}} onDragEnd={()=>{drag.current=null;}} className="cursor-grab select-none text-lg text-ink-muted">⠿</span>}
          <span className="break-words font-medium">{skill.name}</span>
        </div>
        <div role="cell" className="col-start-2 flex min-w-0 items-center gap-2 sm:col-start-auto">{quick?.id===skill._id?<div className="flex flex-wrap items-center gap-1"><input aria-label={"Quick edit "+skill.name+" proficiency"} type="number" min={0} max={100} value={Number.isNaN(quick.value)?'':quick.value} onChange={e=>setQuick({id:skill._id,value:e.target.valueAsNumber})} className="w-20 rounded-md border border-line-strong bg-surface px-2 py-2"/><Button type="button" size="sm" disabled={busy||!Number.isFinite(quick.value)||quick.value<0||quick.value>100} onClick={()=>{void onQuickEdit(skill,quick.value);setQuick(null);}}>Save</Button><Button type="button" size="sm" variant="secondary" onClick={()=>setQuick(null)}>Cancel</Button></div>:<><div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-raised"><div className="h-full bg-action" style={{width:Math.max(0,Math.min(100,skill.proficiency))+'%'}}/></div><button type="button" disabled={busy} aria-label={"Quick edit "+skill.name+" proficiency"} onClick={()=>setQuick({id:skill._id,value:skill.proficiency})} className="min-h-11 min-w-[3rem] rounded-md border border-line px-2 font-mono text-sm">{skill.proficiency}%</button></>}</div>
        <div role="cell" className="col-start-2 flex flex-wrap items-center gap-1 sm:col-start-auto">
          {canReorder&&<><button type="button" aria-label={'Move '+skill.name+' up'} disabled={busy||index===0} onClick={()=>onReorder(category,moveSkill(ids,skill._id,ids[index-1]))} className="grid min-h-11 min-w-11 place-items-center rounded-md border border-line disabled:opacity-40">↑</button><button type="button" aria-label={'Move '+skill.name+' down'} disabled={busy||index===ids.length-1} onClick={()=>onReorder(category,moveSkill(ids,skill._id,ids[index+1]))} className="grid min-h-11 min-w-11 place-items-center rounded-md border border-line disabled:opacity-40">↓</button></>}
          <Button type="button" variant="secondary" size="sm" disabled={busy} onClick={()=>onEdit(skill)} aria-label={'Edit '+skill.name}>Edit</Button>
          <details className="relative"><summary aria-label={"More actions for "+skill.name} className="flex min-h-11 min-w-11 cursor-pointer list-none items-center justify-center rounded-md border border-line">⋯</summary><div className="mt-1 rounded-md border border-line bg-surface p-1"><Button type="button" variant="danger" size="sm" disabled={busy} onClick={()=>onDelete([skill._id])} aria-label={'Delete '+skill.name}>Delete</Button></div></details>
        </div>
      </div>)}</DataTable>
    </section>;
  })}</div>;
}
