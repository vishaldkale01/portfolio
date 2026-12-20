import {useState} from 'react';
import {learningApi,type PlanDetail} from '../../../utils/learningApi';
import {normalizePlanImport,normalizePhaseImport} from '../../../utils/learningImports';
import {PLAN_JSON_PROMPT,PHASE_JSON_PROMPT} from '../../../utils/learningImportPrompts';
import {Field,field,ManagerForm,requireData,secondary} from './ManagerForm';
export function ImportForm({detail,onClose,onSaved,onSelect,onPartial}:{detail?:PlanDetail;onClose:()=>void;onSaved:()=>void;onSelect:(id:string)=>void;onPartial:()=>void}){
 const [json,setJson]=useState(''),[notice,setNotice]=useState(''),[blocked,setBlocked]=useState(false);
 const prompt=detail?PHASE_JSON_PROMPT:PLAN_JSON_PROMPT;
 const save=async()=>{
  if(blocked)throw new Error('Close and refresh; inspect committed records before importing again.');
  let input:unknown;try{input=JSON.parse(json);}catch{throw new Error('Invalid JSON. Check commas, quotes and brackets.');}
  const plan=detail?null:normalizePlanImport(input),phase=detail?normalizePhaseImport(input):null;
  if(plan&&'error' in plan)throw new Error(plan.error);if(phase&&'error' in phase)throw new Error(phase.error);
  let count=0,started=false;
  try{
   started=true;
   const planId=detail?.plan._id??requireData(await learningApi.createPlan(plan&&{title:plan.title,description:plan.description,goals:plan.goals,status:plan.status,targetEndDate:plan.targetEndDate}||{}))._id;
   if(!detail){count++;onSelect(planId);}
   const phases=phase?[{...phase,order:Math.max(0,...(detail?.phases.map(x=>x.order)??[]))+1}]:plan?.phases??[];
   for(const [i,item] of phases.entries()){
    const result=requireData(await learningApi.createPhase({title:item.title,description:item.description,order:item.order,planId,status:(detail?.phases.length??0)+i===0?'in-progress':'not-started'}));count++;
    for(const task of item.tasks){requireData(await learningApi.createTask({...task,planId,phaseId:result._id}));count++;}
   }
  }catch(e){if(started){setBlocked(true);onPartial();}throw new Error(count+' records confirmed saved. Import stopped; check the server before retrying. '+(e instanceof Error?e.message:''));}
 };
 return <ManagerForm title={detail?'Import milestone JSON':'Import project JSON'} dirty={!!json.trim()&&!blocked} onClose={onClose} onSaved={onSaved} save={save} saveLabel="Import">
 <p className="text-sm text-ink-muted">Import creates new records. It never overwrites existing projects. Writes are sequential; if one fails, already saved records remain.</p>
 <details className="rounded-lg border border-line p-3"><summary className="cursor-pointer text-sm">JSON generation prompt</summary><button type="button" className={secondary+' mt-2'} onClick={()=>void navigator.clipboard.writeText(prompt).then(()=>setNotice('Prompt copied.'),()=>setNotice('Select and copy the prompt manually.'))}>Copy prompt</button><pre className="mt-2 whitespace-pre-wrap break-words text-xs">{prompt}</pre></details>
 <Field label="JSON file"><input type="file" accept=".json,application/json" className={field} onChange={async e=>{const file=e.target.files?.[0];if(file){try{setJson(await file.text());}catch{setNotice('Unable to read file.');}}}}/></Field>
 <Field label="JSON"><textarea required className={field+' font-mono'} rows={14} value={json} onChange={e=>setJson(e.target.value)}/></Field>
 {notice&&<p role="status" className="text-sm">{notice}</p>}
 </ManagerForm>;
}
