import {useState} from 'react';
import {learningApi,type PlanDetail,type LearningTask} from '../../../utils/learningApi';
import {taskStatuses} from '../../../utils/learningManagement';
import {Field,field,ManagerForm,requireData,secondary} from './ManagerForm';
export function BatchIssueForm({detail,onClose,onSaved,onPartial}:{detail:PlanDetail;onClose:()=>void;onSaved:()=>void;onPartial:()=>void}){
 const blank=()=>({id:crypto.randomUUID(),title:'',description:'',status:'not-started' as LearningTask['status'],priority:'medium' as NonNullable<LearningTask['priority']>,dueDate:'',phaseId:detail.phases[0]?._id??''});
 const [rows,setRows]=useState(()=>[blank()]);const [blocked,setBlocked]=useState(false);
 const patch=(id:string,changes:Partial<ReturnType<typeof blank>>)=>setRows(old=>old.map(row=>row.id===id?{...row,...changes}:row));
 const save=async()=>{let count=0;try{for(const row of rows){if(!row.title.trim())throw new Error('Each issue needs a title.');const {title,description,status,priority,dueDate,phaseId}=row;requireData(await learningApi.createTask({title,description,status,priority,dueDate:dueDate||undefined,phaseId:phaseId||undefined,planId:detail.plan._id}));count++;}}catch(e){setBlocked(true);onPartial();throw new Error(count+' issues confirmed saved. Review the list before retrying. '+(e instanceof Error?e.message:''));}};
 return <ManagerForm title="Add issues in bulk" dirty={!blocked&&rows.some(x=>x.title.trim())} onClose={onClose} onSaved={onSaved} save={save} saveLabel="Create issues">
 {rows.map((row,i)=><div key={row.id} className="space-y-3 rounded-lg border border-line p-3"><div className="flex justify-between"><h3 className="font-medium">Issue {i+1}</h3>{rows.length>1&&<button type="button" className={secondary} onClick={()=>setRows(old=>old.filter(x=>x.id!==row.id))}>Remove</button>}</div>
 <Field label="Title"><input required className={field} value={row.title} onChange={e=>patch(row.id,{title:e.target.value})}/></Field><Field label="Description"><textarea className={field} value={row.description} onChange={e=>patch(row.id,{description:e.target.value})}/></Field>
 <Field label="Milestone"><select className={field} value={row.phaseId} onChange={e=>patch(row.id,{phaseId:e.target.value})}><option value="">No milestone</option>{detail.phases.map(x=><option key={x._id} value={x._id}>{x.title}</option>)}</select></Field>
 <Field label="Status"><select className={field} value={row.status} onChange={e=>patch(row.id,{status:e.target.value as LearningTask['status']})}>{taskStatuses.map(x=><option key={x}>{x}</option>)}</select></Field><Field label="Priority"><select className={field} value={row.priority} onChange={e=>patch(row.id,{priority:e.target.value as typeof row.priority})}>{['low','medium','high'].map(x=><option key={x}>{x}</option>)}</select></Field><Field label="Due date"><input className={field} type="date" value={row.dueDate} onChange={e=>patch(row.id,{dueDate:e.target.value})}/></Field></div>)}
 <button type="button" className={secondary} onClick={()=>setRows(old=>[...old,blank()])}>Add another issue</button></ManagerForm>;
}
