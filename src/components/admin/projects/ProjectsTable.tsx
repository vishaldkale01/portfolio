import type {Project} from '../../../types';
import type {ProjectTaxonomy} from '../../../types/adminProjects';
import {projectStatus,taxonomyLabel} from '../../../utils/adminProjects';
import {formatProjectDate,isPublicProject} from '../../../utils/projectPresentation';
import {DataTable} from '../ui/DataTable';
import {Button} from '../../Button';
import {Tag} from '../../ui/Tag';

const columns='grid-cols-[2rem_minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,0.8fr)_minmax(100px,0.75fr)]';
export function ProjectsTable({projects,types,selected,busy,onSelect,onEdit,onFeature,onDelete}:{projects:Project[];types:ProjectTaxonomy[];selected:Set<string>;busy:boolean;onSelect:(id:string)=>void;onEdit:(p:Project)=>void;onFeature:(p:Project)=>void;onDelete:(ids:string[])=>void}){
  return <div className="overflow-hidden rounded-xl border border-line bg-surface"><DataTable label="Projects" headers={['Select','Project','Technologies','Status','Actions']} columns={columns}>
    {projects.map(p=><div key={p._id??p.title} role="row" className={`grid gap-3 px-4 py-4 sm:grid-cols-[2rem_minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,0.8fr)_minmax(100px,0.75fr)] sm:items-start`}>
      <div role="cell" className="flex items-center"><input type="checkbox" aria-label={`Select ${p.title}`} disabled={!p._id||busy} checked={!!p._id&&selected.has(p._id)} onChange={()=>p._id&&onSelect(p._id)}/></div>
      <div role="cell" className="min-w-0"><button type="button" onClick={()=>onEdit(p)} disabled={!p._id||busy} className="break-words text-left font-semibold text-action-text hover:underline">{p.title}</button><p className="mt-1 text-xs text-ink-muted">{formatProjectDate(p.startDate)??'No date'}</p><div className="mt-2 flex flex-wrap gap-1">{p.projectTypes.map(t=><Tag key={t}>{taxonomyLabel(types,t)}</Tag>)}</div></div>
      <div role="cell" className="flex min-w-0 flex-wrap gap-1">{p.techStack.map((t,i)=><Tag key={i}>{t}</Tag>)}</div>
      <div role="cell" className="space-y-2"><div className="flex flex-wrap gap-1"><Tag tone={projectStatus(p)==='active'?'success':'neutral'}>{projectStatus(p)}</Tag>{!isPublicProject(p)&&<Tag>Hidden</Tag>}</div><label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" aria-label={`Feature ${p.title}`} disabled={!p._id||busy} checked={!!p.featured} onChange={()=>onFeature(p)}/>Featured</label></div>
      <div role="cell" className="flex flex-wrap gap-2"><Button size="sm" variant="secondary" disabled={!p._id||busy} onClick={()=>onEdit(p)}>Edit</Button><Button size="sm" variant="danger" disabled={!p._id||busy} onClick={()=>p._id&&onDelete([p._id])}>Delete</Button></div>
    </div>)}
  </DataTable></div>;
}
