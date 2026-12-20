import {useState} from 'react';
import type {LearningExercise,Flashcard} from '../../../utils/learningApi';
import {Field,field,secondary} from './ManagerForm';
import {parseExerciseDrafts} from '../../../utils/learningManagement';
function parseArray<T>(value:string):T[]|null{try{const parsed=JSON.parse(value);return Array.isArray(parsed)?parsed:null;}catch{return null;}}
export function ExerciseFields({value,onChange}:{value:string;onChange:(value:string)=>void}){
 const [json,setJson]=useState(false);
 const items=parseExerciseDrafts(value);
 const update=(index:number,patch:Partial<LearningExercise>)=>items&&onChange(JSON.stringify(items.map((item,i)=>i===index?{...item,...patch}:item),null,2));
 const write=(next:LearningExercise[])=>onChange(JSON.stringify(next,null,2));
 return <section className="space-y-3"><div className="flex flex-wrap justify-between gap-2"><h3 className="font-semibold">Exercises</h3><button type="button" className={secondary} disabled={!items} onClick={()=>setJson(!json)}>{json&&items?'Form view':'JSON view'}</button></div>
 {json||!items?<><Field label="Exercises JSON"><textarea className={field+' font-mono'} rows={14} value={value} onChange={e=>onChange(e.target.value)}/></Field>{!items&&<p role="alert" className="text-sm text-status-danger">Enter a valid array of exercise objects to return to form view.</p>}</>:<>
 {items.map((item,index)=><details key={index} className="space-y-3 rounded-lg border border-line p-3"><summary className="cursor-pointer break-words">{index+1}. {item.prompt?.slice(0,70)||'New exercise'}</summary><Field label="Type"><select className={field} value={item.type} onChange={e=>update(index,{type:e.target.value as LearningExercise['type']})}>{['coding','reading','quiz','project','debugging'].map(x=><option key={x}>{x}</option>)}</select></Field>
 <Field label="Prompt"><textarea className={field} rows={4} value={item.prompt??''} onChange={e=>update(index,{prompt:e.target.value})}/></Field>
 {item.type==='coding'&&<><Field label="Language"><select className={field} value={item.language??'javascript'} onChange={e=>update(index,{language:e.target.value as LearningExercise['language']})}><option>javascript</option><option>python</option></select></Field><Field label="Starter code"><textarea className={field+' font-mono'} rows={6} value={item.starterCode??''} onChange={e=>update(index,{starterCode:e.target.value})}/></Field><Field label="Expected output"><textarea className={field} value={item.expectedOutput??''} onChange={e=>update(index,{expectedOutput:e.target.value})}/></Field></>}
 <Field label="Difficulty"><select className={field} value={item.difficulty??'easy'} onChange={e=>update(index,{difficulty:e.target.value as LearningExercise['difficulty']})}>{['easy','medium','hard'].map(x=><option key={x}>{x}</option>)}</select></Field>
 <Field label="Hints (one per line)"><textarea className={field} value={(item.hints??[]).join('\n')} onChange={e=>update(index,{hints:e.target.value.split('\n')})}/></Field><Field label="Solution"><textarea className={field} rows={4} value={item.solution??''} onChange={e=>update(index,{solution:e.target.value})}/></Field>
 <div className="flex flex-wrap gap-2"><button type="button" className={secondary+' text-status-danger'} onClick={()=>write(items.filter((_,i)=>i!==index).map((x,i)=>({...x,order:i+1})))}>Remove exercise</button></div></details>)}
 <button type="button" className={secondary} onClick={()=>write([...items,{type:'coding',prompt:'',language:'javascript',difficulty:'easy',order:items.length+1}])}>Add exercise</button></>}
 </section>;
}
export function ResourceFields({resources,flashcards,onResources,onFlashcards}:{resources:string;flashcards:string;onResources:(v:string)=>void;onFlashcards:(v:string)=>void}){
 const links=parseArray<string>(resources)??[],cards=parseArray<Flashcard>(flashcards)??[];
 const writeLinks=(v:string[])=>onResources(JSON.stringify(v,null,2));
 const writeCards=(v:Flashcard[])=>onFlashcards(JSON.stringify(v,null,2));
 return <section className="space-y-3"><h3 className="font-semibold">Resources</h3>
 {links.map((link,i)=><div key={i} className="flex items-end gap-2"><div className="min-w-0 flex-1"><Field label={'Resource '+(i+1)}><input className={field} value={link} onChange={e=>writeLinks(links.map((v,n)=>n===i?e.target.value:v))}/></Field></div><button type="button" className={secondary} onClick={()=>writeLinks(links.filter((_,n)=>n!==i))}>Remove</button></div>)}
 <button type="button" className={secondary} onClick={()=>writeLinks([...links,''])}>Add resource</button>
 <h3 className="font-semibold">Flashcards</h3>{cards.map((card,i)=><div key={i} className="space-y-2 rounded-lg border border-line p-3"><Field label="Question"><textarea className={field} value={card.question} onChange={e=>writeCards(cards.map((x,n)=>n===i?{...x,question:e.target.value}:x))}/></Field><Field label="Answer"><textarea className={field} value={card.answer} onChange={e=>writeCards(cards.map((x,n)=>n===i?{...x,answer:e.target.value}:x))}/></Field><button type="button" className={secondary+' text-status-danger'} onClick={()=>writeCards(cards.filter((_,n)=>n!==i))}>Remove flashcard</button></div>)}<button type="button" className={secondary} onClick={()=>writeCards([...cards,{question:'',answer:''}])}>Add flashcard</button></section>;
}
