import type { LearningTask, PlanDetail } from './learningApi';
import type { PhaseGroup, TaskFilter, DailyLogDraft } from '../types/publicLearning';

export const statusOptions: { value: LearningTask['status']; label: string }[] = [
  {value:'pending',label:'Pending'}, {value:'not-started',label:'Not started'},
  {value:'in-progress',label:'In progress'}, {value:'learning',label:'Learning'},
  {value:'practiced',label:'Practiced'}, {value:'revised',label:'Revised'}, {value:'completed',label:'Completed'},
];
export const statusLabel = (status: LearningTask['status']) => statusOptions.find(s=>s.value===status)?.label ?? status;
export function completion(tasks: LearningTask[]) {
  const completed = tasks.filter(t=>t.status==='completed').length;
  return { completed,total:tasks.length,percentage:tasks.length?Math.round(completed/tasks.length*100):0 };
}
export function groupTasks(detail: PlanDetail): PhaseGroup[] {
  const compare = (a: LearningTask,b: LearningTask) => (a.order??0)-(b.order??0) || String(a.createdAt??'').localeCompare(String(b.createdAt??'')) || a._id.localeCompare(b._id);
  const phases = [...detail.phases].sort((a,b)=>a.order-b.order);
  const groups: PhaseGroup[] = phases.map(phase=>({phase,tasks:detail.tasks.filter(t=>t.phaseId===phase._id).sort(compare)}));
  const ids=new Set(phases.map(p=>p._id));
  const unassigned=detail.tasks.filter(t=>!t.phaseId||!ids.has(t.phaseId)).sort(compare);
  if(unassigned.length) groups.push({phase:null,tasks:unassigned});
  return groups;
}
export function filterTasks(tasks: LearningTask[], query:string, filter:TaskFilter) {
  const words=query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  return tasks.filter(t=>(filter==='all'||(filter==='completed'?t.status==='completed':t.status!=='completed'))&&words.every(w=>[t.title,t.description,t.aim].join(' ').toLocaleLowerCase().includes(w)));
}
export function duration(seconds=0) {
  const s=Math.max(0,Number.isFinite(seconds)?seconds:0); const h=Math.floor(s/3600); const m=Math.floor(s%3600/60);
  return h?`${h}h ${m}m`:`${m}m`;
}
export function dateLabel(value?:string) {
  if(!value || !Number.isFinite(Date.parse(value))) return null;
  return new Date(value).toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'});
}
const publicConceptPlaceholders = new Set(['concept','key concept','practice goal','project connection']);
export function isMeaningfulPublicConcept(value?:string) {
  const normalized=(value??'').trim().toLocaleLowerCase().replace(/\s+/g,' ');
  return Boolean(normalized) && !publicConceptPlaceholders.has(normalized);
}
export function newLog(task:LearningTask):DailyLogDraft {
  return {lessonSummary:'',practiceSummary:'',projectConnection:'',doubts:'',notes:'',confidenceScore:String(Math.min(5,Math.max(1,Math.round(task.confidenceScore??3))))};
}
export function lessonSections(task:LearningTask) {
  const sections=[...(task.lessonSections??[])].sort((a,b)=>a.order-b.order);
  const legacy=[{title:'Python concept',content:task.pythonConcept},{title:'Trading concept',content:task.tradingConcept},{title:'Project connection',content:task.projectConnection}];
  for(const item of legacy) if(item.content && !sections.some(s=>s.content===item.content)) sections.push({title:item.title,content:item.content,order:sections.length+1});
  return sections;
}
export function exercisesFor(task:LearningTask) {
  return (task.exercises?.length?[...task.exercises]:task.exercise?[task.exercise]:[]).sort((a,b)=>(a.order??0)-(b.order??0));
}
