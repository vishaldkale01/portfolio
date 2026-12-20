import type {Experience} from '../types';
import type {ExperienceDraft,ExperienceFilter,ExperienceSort} from '../types/adminExperiences';
const day=(value:Date|string|undefined)=>value&&Number.isFinite(Date.parse(String(value)))?new Date(value).toISOString().slice(0,10):'';
const rank=(value:number|undefined)=>typeof value==='number'&&Number.isFinite(value)&&value>=0?value:Number.MAX_SAFE_INTEGER;
const newest=(a:Experience,b:Experience)=>String(b.startDate??'').localeCompare(String(a.startDate??''))||String(a._id??'').localeCompare(String(b._id??''));
export function experienceDraft(value:Experience|null):ExperienceDraft{
 return {company:value?.company??'',role:value?.role??'',description:value?.description??'',startDate:value?day(value.startDate):new Date().toISOString().slice(0,10),endDate:day(value?.endDate)||null,isCurrentRole:value?.isCurrentRole??false,responsibilities:value?.responsibilities??[],technologies:value?.technologies??[]};
}
export function experiencePatch(draft:ExperienceDraft,initial:ExperienceDraft|null):Partial<ExperienceDraft>{
 return Object.fromEntries(Object.entries(draft).filter(([key,value])=>!initial||JSON.stringify(value)!==JSON.stringify(initial[key as keyof ExperienceDraft])));
}
export function validateExperience(draft:ExperienceDraft,initial:ExperienceDraft|null=null):string|null{
 if(!draft.company.trim()||!draft.role.trim()||!draft.description.trim()||!draft.startDate)return 'Company, role, description and start date are required.';
 if(!Number.isFinite(Date.parse(draft.startDate)))return 'Enter a valid start date.';
 if(draft.endDate&&(!Number.isFinite(Date.parse(draft.endDate))||draft.endDate<draft.startDate)&&(!initial||draft.startDate!==initial.startDate||draft.endDate!==initial.endDate))return 'End date cannot be before start date.';
 if(draft.company.length>1000||draft.role.length>1000||draft.description.length>200000)return 'Company, role or description is too long.';
 if([draft.responsibilities,draft.technologies].some(xs=>xs.length>500||xs.some(x=>x.length>20000)))return 'Too many or overly long list entries.';
 return null;
}
export function filterExperiences(items:Experience[],query:string,filter:ExperienceFilter,sort:ExperienceSort){
 const q=query.trim().toLowerCase();
 return items.filter(x=>(filter==='all'||(filter==='current'?x.isCurrentRole:!x.isCurrentRole))&&[x.company,x.role,x.description,...x.responsibilities,...x.technologies].join(' ').toLowerCase().includes(q))
 .sort((a,b)=>sort==='manual'?rank(a.displayOrder)-rank(b.displayOrder)||newest(a,b):sort==='company'?a.company.localeCompare(b.company)||newest(a,b):sort==='oldest'?-newest(a,b):newest(a,b));
}
export function moveExperience(items:Experience[],key:string,delta:-1|1):string[]|null{
 const keys=items.map(x=>x._id);if(keys.some(x=>!x))return null;
 const i=keys.indexOf(key),next=i+delta;if(i<0||next<0||next>=keys.length)return null;
 [keys[i],keys[next]]=[keys[next],keys[i]];return keys as string[];
}
