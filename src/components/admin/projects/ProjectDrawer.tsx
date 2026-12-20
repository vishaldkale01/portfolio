import {useEffect,useState} from 'react';
import type {Project} from '../../../types';
import type {ProjectDraft,ProjectTaxonomy,ProjectCaseStudy} from '../../../types/adminProjects';
import {projectDraft,projectPatch,validateProject,splitTags} from '../../../utils/adminProjects';
import {Drawer} from '../ui/Drawer';
import {Field} from '../../ui/Field';
import {Button} from '../../Button';

const tabs=['Basics','Case study','Links','Media'] as const;
const sections: [keyof ProjectCaseStudy,string][]=[['problem','Problem & context'],['architecture','Architecture'],['decisions','Design decisions & trade-offs'],['results','Documented results'],['limitations','Limitations']];
export function ProjectDrawer({project,types,busy,onClose,onSave}:{project:Project|null;types:ProjectTaxonomy[];busy:boolean;onClose:()=>void;onSave:(draft:object,id?:string)=>Promise<string|null>}){
  const [initial]=useState(()=>projectDraft(project)),[draft,setDraft]=useState(initial);
  const [tab,setTab]=useState<typeof tabs[number]>('Basics'),[error,setError]=useState<string|null>(null),[discard,setDiscard]=useState(false);
  const [tech,setTech]=useState(initial.techStack.join(', ')),[tags,setTags]=useState(initial.tags.join(', '));
  const dirty=JSON.stringify(initial)!==JSON.stringify(draft)||tech!==initial.techStack.join(', ')||tags!==initial.tags.join(', ');
  const update=<K extends keyof ProjectDraft>(key:K,value:ProjectDraft[K])=>setDraft(prev=>({...prev,[key]:value}));
  const close=()=>{if(!busy){if(dirty)setDiscard(true);else onClose();}};
  useEffect(()=>{if(!dirty)return;const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue='';};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);},[dirty]);
  const submit=async(e:React.FormEvent)=>{
    e.preventDefault();const normalized={...draft,techStack:tech===initial.techStack.join(', ')?initial.techStack:splitTags(tech),tags:tags===initial.tags.join(', ')?initial.tags:splitTags(tags)};
    const invalid=validateProject(normalized);if(invalid){setError(invalid);setTab(invalid.startsWith('Link')||invalid.startsWith('Enter a complete')?'Links':'Basics');return;}
    setError(null);const result=await onSave(projectPatch(normalized,project?initial:null),project?._id);if(result)setError(result);
  };
  const field=(key:'title'|'slug'|'githubUrl'|'liveUrl'|'imageUrl',label:string,required=false)=><Field label={label} required={required}>{a=><input {...a} value={draft[key]} required={required} onChange={e=>update(key,e.target.value)} maxLength={key==='title'?1000:2000}/>}</Field>;
  const available=[...new Set([...types.map(t=>t.key),...draft.projectTypes])];
  return <Drawer open fixedFooter title={project?'Edit project':'Add project'} onClose={close}>
    <form noValidate onSubmit={submit} className="flex min-h-0 flex-1 flex-col gap-4">
      <div role="group" aria-label="Editor sections" className="grid shrink-0 grid-cols-2 gap-2 sm:grid-cols-4">{tabs.map(t=><button key={t} type="button" aria-pressed={tab===t} onClick={()=>setTab(t)} className={`min-h-11 rounded-lg border px-2 text-xs font-semibold ${tab===t?'border-action bg-action/10 text-action-text':'border-line text-ink-muted'}`}>{t}</button>)}</div>
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-1">
      {tab==='Basics'&&<>
        {field('title','Project title',true)}
        <Field label="Description" required>{a=><textarea {...a} rows={5} value={draft.description} onChange={e=>update('description',e.target.value)}/>}</Field>
        <fieldset className="space-y-2"><legend className="text-sm font-semibold">Project types</legend><div className="flex flex-wrap gap-2">{available.map(key=><label key={key} className="flex min-h-11 items-center gap-2 rounded-lg border border-line px-3 text-sm"><input type="checkbox" checked={draft.projectTypes.includes(key)} onChange={e=>update('projectTypes',e.target.checked?[...draft.projectTypes,key]:draft.projectTypes.filter(t=>t!==key))}/>{types.find(t=>t.key===key)?.label??key}</label>)}</div></fieldset>
        <Field label="Technology stack" hint="Separate technologies with commas.">{a=><input {...a} value={tech} onChange={e=>setTech(e.target.value)}/>}</Field>
        <Field label="Tags" hint="Separate tags with commas.">{a=><input {...a} value={tags} onChange={e=>setTags(e.target.value)}/>}</Field>
        <Field label="Status">{a=><select {...a} value={draft.status} onChange={e=>update('status',e.target.value)}><option value="">Default (based on dates)</option>{[...new Set(['active','planned','completed','paused','archived',draft.status].filter(Boolean))].map(s=><option key={s}>{s}</option>)}</select>}</Field>
        <div className="grid gap-3 sm:grid-cols-2"><Field label="Start date" required>{a=><input {...a} type="date" value={draft.startDate} onChange={e=>update('startDate',e.target.value)}/>}</Field><Field label="End date">{a=><input {...a} type="date" value={draft.endDate??''} onChange={e=>update('endDate',e.target.value||null)}/>}</Field></div>
        {([['isCurrentProject','Current project'],['featured','Featured on Home'],['isPublic','Public project'],['isVisible','Visible in catalog']] as const).map(([key,label])=><label key={key} className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={draft[key]} onChange={e=>update(key,e.target.checked)}/>{label}</label>)}
        {field('slug','Slug (optional)')}
      </>}
      {tab==='Case study'&&<><p className="text-sm text-ink-muted">Optional editorial sections appear in the public project detail. Include only documented results.</p>{sections.map(([key,label])=><Field key={key} label={label}>{a=><textarea {...a} rows={5} maxLength={20000} value={draft.caseStudy?.[key]??''} onChange={e=>update('caseStudy',{...draft.caseStudy,[key]:e.target.value})}/>}</Field>)}</>}
      {tab==='Links'&&<>{field('githubUrl','Source code URL')}{field('liveUrl','Live demo URL')}</>}
      {tab==='Media'&&<>{field('imageUrl','Project image URL')}<p className="text-sm text-ink-muted">Use a public image URL; files are not uploaded to the Worker.</p></>}
      </div>
      {error&&<p role="alert" className="rounded-lg border border-status-danger p-3 text-sm text-status-danger">{error}</p>}
      {discard&&<div role="alert" className="rounded-lg border border-status-warning p-3 text-sm"><p>Discard unsaved changes?</p><div className="mt-2 flex gap-2"><Button type="button" variant="danger" onClick={onClose}>Discard</Button><Button type="button" variant="secondary" onClick={()=>setDiscard(false)}>Keep editing</Button></div></div>}
      <div className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-line bg-surface pt-3"><Button type="button" variant="secondary" disabled={busy} onClick={close}>Cancel</Button><Button type="submit" isLoading={busy} disabled={!!project&&!dirty}>Save project</Button></div>
    </form>
  </Drawer>;
}
