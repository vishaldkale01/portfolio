import {useState} from 'react';
import {learningApi,type LearningPlan,type Phase,type PlanDetail} from '../../../utils/learningApi';
import {changedFields,planStatuses,phaseStatuses} from '../../../utils/learningManagement';
import {Field,field,ManagerForm,requireData} from './ManagerForm';
type Callbacks={onClose:()=>void;onSaved:()=>void};
export function ProjectForm({plan,onClose,onSaved,onSelect}:{plan?:LearningPlan;onSelect:(id:string)=>void}&Callbacks){
 const [initial]=useState(()=>({title:plan?.title??'',description:plan?.description??'',status:plan?.status??'active' as LearningPlan['status'],isPublic:plan?.isPublic??true,goals:plan?.goals??[],startDate:plan?.startDate?.slice(0,10)??'',targetEndDate:plan?.targetEndDate?.slice(0,10)??'',actualEndDate:plan?.actualEndDate?.slice(0,10)??''}));
 const [draft,setDraft]=useState(initial);
 const patch=<K extends keyof typeof draft>(key:K,value:typeof draft[K])=>setDraft(old=>({...old,[key]:value}));
 const save=async()=>{if(!draft.title.trim())throw new Error('Title is required.');const payload=plan?changedFields(initial,draft):{...draft,startDate:draft.startDate||undefined,targetEndDate:draft.targetEndDate||undefined,actualEndDate:draft.actualEndDate||undefined};const response=requireData(plan?await learningApi.updatePlan(plan._id,payload):await learningApi.createPlan(payload));onSelect(response._id);};
 return <ManagerForm title={plan?'Edit project':'New project'} dirty={JSON.stringify(initial)!==JSON.stringify(draft)} onClose={onClose} onSaved={onSaved} save={save}>
 <Field label="Title"><input className={field} required value={draft.title} onChange={e=>patch('title',e.target.value)}/></Field>
 <Field label="Description"><textarea className={field} rows={4} value={draft.description} onChange={e=>patch('description',e.target.value)}/></Field>
 <Field label="Status"><select className={field} value={draft.status} onChange={e=>patch('status',e.target.value as LearningPlan['status'])}>{planStatuses.map(x=><option key={x}>{x}</option>)}</select></Field>
 <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={draft.isPublic} onChange={e=>patch('isPublic',e.target.checked)} className="h-5 w-5 accent-action"/>Visible on public portfolio</label>
 <Field label="Goals (one per line)"><textarea className={field} rows={4} value={draft.goals.join('\n')} onChange={e=>patch('goals',e.target.value.split('\n'))}/></Field>
 {(['startDate','targetEndDate','actualEndDate'] as const).map((key,i)=><Field key={key} label={['Start date','Target end date','Actual end date'][i]}><input type="date" className={field} value={draft[key]} onChange={e=>patch(key,e.target.value)}/></Field>)}
 </ManagerForm>;
}
export function MilestoneForm({detail,phase,onClose,onSaved}:{detail:PlanDetail;phase?:Phase}&Callbacks){
 const [initial]=useState(()=>({title:phase?.title??'',description:phase?.description??'',order:phase?.order??Math.max(0,...detail.phases.map(x=>x.order))+1,status:phase?.status??(detail.phases.length?'not-started':'in-progress') as Phase['status']}));
 const [draft,setDraft]=useState(initial);
 const patch=<K extends keyof typeof draft>(key:K,value:typeof draft[K])=>setDraft(old=>({...old,[key]:value}));
 const save=async()=>{if(!draft.title.trim())throw new Error('Title is required.');requireData(phase?await learningApi.updatePhase(phase._id,changedFields(initial,draft)):await learningApi.createPhase({...draft,planId:detail.plan._id}));};
 return <ManagerForm title={phase?'Edit milestone':'New milestone'} dirty={JSON.stringify(initial)!==JSON.stringify(draft)} onClose={onClose} onSaved={onSaved} save={save}>
 <Field label="Title"><input className={field} required value={draft.title} onChange={e=>patch('title',e.target.value)}/></Field>
 <Field label="Description"><textarea className={field} rows={4} value={draft.description} onChange={e=>patch('description',e.target.value)}/></Field>
 <Field label="Order"><input className={field} type="number" min={1} required value={draft.order} onChange={e=>patch('order',Number(e.target.value))}/></Field>
 <Field label="Status"><select className={field} value={draft.status} onChange={e=>patch('status',e.target.value as Phase['status'])}>{phaseStatuses.map(x=><option key={x}>{x}</option>)}</select></Field>
 </ManagerForm>;
}
