import type {AdminSkill,SkillDraft,SkillSort} from '../types/adminSkills';
export const newSkillDraft=():SkillDraft=>({name:'',category:'',proficiency:50});
export function skillGroups(skills:AdminSkill[],query:string,category:string,sort:SkillSort){
  const groups=new Map<string,AdminSkill[]>();
  const term=query.trim().toLowerCase();
  for(const skill of skills){
    if(category&&skill.category!==category)continue;
    if(term&&![skill.name,skill.category].some(x=>x.toLowerCase().includes(term)))continue;
    const group=groups.get(skill.category)??[];group.push(skill);groups.set(skill.category,group);
  }
  for(const group of groups.values()){
    if(sort==='name')group.sort((a,b)=>a.name.localeCompare(b.name));
    if(sort==='proficiency')group.sort((a,b)=>b.proficiency-a.proficiency||a.name.localeCompare(b.name));
  }
  return [...groups.entries()].sort(([a],[b])=>a.localeCompare(b));
}
export function moveSkill(ids:string[],from:string,to:string){
  const next=[...ids],i=next.indexOf(from),j=next.indexOf(to);
  if(i<0||j<0||i===j)return next;
  next.splice(i,1);next.splice(j,0,from);return next;
}
export function validateSkill(draft:SkillDraft){
  if(!draft.name.trim()||!draft.category.trim())return 'Enter a skill name and category.';
  if(draft.name.length>1000||draft.category.length>1000)return 'Name and category must be at most 1,000 characters.';
  if(!Number.isFinite(draft.proficiency)||draft.proficiency<0||draft.proficiency>100)return 'Proficiency must be between 0 and 100.';
  return null;
}
