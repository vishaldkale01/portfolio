import type {LearningPlan,Phase,LearningTask,LearningExercise} from './learningApi';
import type {IssueWrite} from '../types/learningWorkspace';
export const taskStatuses:LearningTask['status'][]=['pending','not-started','in-progress','learning','practiced','revised','completed'];
export const planStatuses:LearningPlan['status'][]=['active','paused','completed','archived'];
export const phaseStatuses:Phase['status'][]=['not-started','in-progress','completed'];
export function changedFields<T extends object>(before:T,after:T):Partial<T>{
 return Object.fromEntries(Object.entries(after).filter(([key,value])=>JSON.stringify(value)!==JSON.stringify(before[key as keyof T]))) as Partial<T>;
}
export function validateMaterial(field:string,value:unknown):string|null{
 if(!Array.isArray(value))return field+' must be an array.';
 if(field==='resources')return value.every(x=>typeof x==='string')?null:'Resources must be strings.';
 if(!value.every(x=>x&&typeof x==='object'))return field+' must contain objects.';
 if(field==='lessonSections'&&!value.every(x=>typeof x.title==='string'&&x.title.trim()&&typeof x.content==='string'&&x.content.trim()))return 'Each lesson needs a title and content.';
 if(field==='flashcards'&&!value.every(x=>typeof x.question==='string'&&x.question.trim()&&typeof x.answer==='string'&&x.answer.trim()))return 'Each flashcard needs a question and answer.';
 if(field==='exercises'&&!value.every(x=>['coding','reading','quiz','project','debugging'].includes(x.type)&&typeof x.prompt==='string'&&x.prompt.trim()))return 'Each exercise needs a valid type and prompt.';
 return null;
}
export function materialPatch(task:LearningTask,patch:IssueWrite):IssueWrite{
 return changedFields(task as IssueWrite,{...task,...patch});
}

// Form mode accepts incomplete exercise drafts but never malformed JSON shapes.
export function parseExerciseDrafts(value:string):LearningExercise[]|null {
 try{
  const items:unknown=JSON.parse(value);
  if(!Array.isArray(items)||!items.every(item=>item&&typeof item==='object'&&!Array.isArray(item)
    &&['type','prompt','language','starterCode','expectedOutput','difficulty','solution'].every(key=>item[key]===undefined||typeof item[key]==='string')
    &&(item.hints===undefined||(Array.isArray(item.hints)&&item.hints.every((hint:unknown)=>typeof hint==='string')))))return null;
  return items as LearningExercise[];
 }catch{return null;}
}
