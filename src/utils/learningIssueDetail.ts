import type {LearningTask,TaskComment} from './learningApi';
import type {IssueWrite} from '../types/learningWorkspace';

// Preserve the existing checklist and send only the field being changed.
export function subtaskPatch(task:LearningTask,id:string,done:boolean):IssueWrite|null{
 const target=task.subtasks?.find(item=>item.id===id);
 if(!target||target.done===done)return null;
 return {subtasks:task.subtasks?.map(item=>item.id===id?{...item,done}:item)};
}
export function taskMaterials(task:LearningTask){
 const lessons=[...(task.lessonSections??[])].sort((a,b)=>(a.order??0)-(b.order??0));
 const exercises=task.exercises?.length?[...task.exercises].sort((a,b)=>(a.order??0)-(b.order??0)):task.exercise?[task.exercise]:[];
 const legacy=[{title:'Python concept',content:task.pythonConcept},{title:'Trading concept',content:task.tradingConcept},{title:'Project connection',content:task.projectConnection}].filter(item=>!!item.content);
 return {lessons,exercises,legacy,resources:task.resources??[],flashcards:task.flashcards??[],aim:task.aim};
}
export function safeResourceUrl(value:string):string|null{
 try{const u=new URL(value);return (u.protocol==='https:'||u.protocol==='http:')&&!u.username&&!u.password?u.href:null;}catch{return null;}
}
export function commentList(value:unknown):TaskComment[]|null{
 const candidate=Array.isArray(value)?value:value&&typeof value==='object'&&'data' in value?value.data:null;
 if(!Array.isArray(candidate))return null;
 if(!candidate.every(c=>c&&typeof c==='object'&&typeof c._id==='string'&&typeof c.content==='string'&&typeof c.author==='string'&&typeof c.createdAt==='string'&&typeof c.isAdminComment==='boolean'))return null;
 return candidate as TaskComment[];
}
// Parse into an inert template, then return text only; never insert stored HTML
// into the live DOM. Preserve preformatted blocks and ordinary plain code.
export function readableLearningText(value?:string):string{
 const input=value??'';
 if(!/<\/?(?:p|div|h[1-6]|ul|ol|li|pre|code|br|strong|em|blockquote|table|a|span|script|style)\b/i.test(input)||typeof document==='undefined')return input;
 const template=document.createElement('template');template.innerHTML=input;
 const walk=(node:Node):string=>{
  if(node.nodeType===3)return node.textContent??'';
  if(node.nodeType!==1&&node.nodeType!==11)return '';
  const tag=node.nodeType===1?(node as Element).tagName:'';
  if(['SCRIPT','STYLE','IFRAME','OBJECT','EMBED','TEMPLATE'].includes(tag))return '';
  if(tag==='BR')return '\n';
  const body=Array.from(node.childNodes).map(walk).join('');
  return (tag==='LI'?'• ':'')+body+(/^(P|DIV|H[1-6]|LI|PRE|BLOCKQUOTE|TR|UL|OL)$/.test(tag)?'\n':'');
 };
 return walk(template.content).trim();
}
