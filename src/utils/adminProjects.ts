import type {Project} from '../types';
import type {ProjectDraft,ProjectTaxonomy} from '../types/adminProjects';
export const typeKey=(label:string)=>label.trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export const splitTags=(value:string)=>value.split(',').map(t=>t.trim()).filter(Boolean);
const day=(value:Date|string|undefined)=>value&&Number.isFinite(Date.parse(String(value)))?new Date(value).toISOString().slice(0,10):'';
export function projectDraft(project:Project|null):ProjectDraft{
  return {
    title:project?.title??'',description:project?.description??'',techStack:project?.techStack??[],projectTypes:project?.projectTypes??[],
    startDate:project?day(project.startDate):new Date().toISOString().slice(0,10),endDate:day(project?.endDate)||null,
    isCurrentProject:project?.isCurrentProject??false,status:project?.status??'',featured:project?.featured??false,
    isPublic:project?.isPublic!==false,isVisible:project?.isVisible!==false,slug:project?.slug??'',
    githubUrl:project?.githubUrl||project?.githubLink||'',liveUrl:project?.liveUrl||project?.demoLink||'',imageUrl:project?.imageUrl??'',
    tags:project?.tags??[],caseStudy:project?.caseStudy??null,
  };
}
export function projectPatch(draft:ProjectDraft,initial:ProjectDraft|null):Partial<ProjectDraft>&{githubLink?:string;demoLink?:string}{
  const result=Object.fromEntries(Object.entries(draft).filter(([key,value])=>!initial||JSON.stringify(value)!==JSON.stringify(initial[key as keyof ProjectDraft]))) as Partial<ProjectDraft>;
  // Clearing a link must also clear the legacy alias used by the public UI.
  return {...result,...(result.githubUrl!==undefined?{githubLink:result.githubUrl}:{}),...(result.liveUrl!==undefined?{demoLink:result.liveUrl}:{})};
}
export function validateProject(draft:ProjectDraft):string|null{
  if(!draft.title.trim()||!draft.description.trim()||!draft.startDate)return 'Title, description and start date are required.';
  if(draft.endDate&&draft.endDate<draft.startDate)return 'End date cannot be before start date.';
  for(const url of [draft.githubUrl,draft.liveUrl,draft.imageUrl]){
    if(!url)continue;
    try{if(!['http:','https:'].includes(new URL(url).protocol))return 'Links and images must use HTTP or HTTPS.';}catch{return 'Enter a complete HTTP or HTTPS URL.';}
  }
  return null;
}
export const projectStatus=(project:Project)=>project.status|| (project.isCurrentProject?'active':project.endDate?'completed':'unspecified');
export function filterAdminProjects(projects:Project[],query:string,type:string,status:string,sort:string){
  const q=query.trim().toLowerCase();
  return projects.filter(p=>(!type||p.projectTypes.includes(type))&&(!status||projectStatus(p)===status)&&[p.title,p.description,...p.techStack,...p.projectTypes].join(' ').toLowerCase().includes(q)).sort((a,b)=>sort==='name'?a.title.localeCompare(b.title):sort==='featured'?Number(!!b.featured)-Number(!!a.featured)||a.title.localeCompare(b.title):Date.parse(String(b.startDate))-Date.parse(String(a.startDate)));
}
export const taxonomyLabel=(types:ProjectTaxonomy[],key:string)=>types.find(t=>t.key===key)?.label??key;
