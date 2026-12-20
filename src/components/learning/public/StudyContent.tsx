import {createElement,Fragment,lazy,Suspense,useMemo,useState,type ReactNode} from 'react';
import type {LearningTask,LearningExercise} from '../../../utils/learningApi';
import {lessonSections,exercisesFor} from '../../../utils/publicLearning';
import {safeResourceUrl} from '../../../utils/learningIssueDetail';
import {panel,field} from './LearningUI';
import {State} from '../../ui/State';

const CodeEditor=lazy(()=>import('../CodeExerciseEditor'));
const allowed=new Set(['P','DIV','H1','H2','H3','H4','H5','H6','UL','OL','LI','PRE','CODE','BR','HR','STRONG','B','EM','I','U','S','BLOCKQUOTE','TABLE','THEAD','TBODY','TFOOT','TR','TD','TH','A','IMG','SPAN','DL','DT','DD','SUB','SUP']);
const blocked=new Set(['SCRIPT','STYLE','IFRAME','OBJECT','EMBED','TEMPLATE','SVG','MATH','FORM','INPUT','BUTTON','LINK','META','BASE','VIDEO','AUDIO']);
// Create React elements from an inert document with a tag/attribute allowlist.
// No raw HTML, event handlers, arbitrary CSS, or active URL protocols reach the page.
export function RichLesson({value}:{value:string}){
  const content=useMemo(()=>{
    if(!/<\/?(?:p|div|h[1-6]|ul|ol|li|pre|code|br|hr|strong|b|em|i|blockquote|table|a|img|span|script|style|iframe|svg|math)\b/i.test(value))return value;
    const template=document.createElement('template');template.innerHTML=value;
    function walk(node:Node,key:string):ReactNode{
      if(node.nodeType===3)return node.textContent;
      if(node.nodeType!==1)return null;
      const el=node as Element,tag=el.tagName;
      if(blocked.has(tag))return null;
      const children=Array.from(node.childNodes).map((n,i)=>walk(n,key+'-'+i));
      if(!allowed.has(tag))return <Fragment key={key}>{children}</Fragment>;
      if(tag==='A'){const href=safeResourceUrl(el.getAttribute('href')??'');return href?<a key={key} href={href} target="_blank" rel="noopener noreferrer">{children}</a> :<Fragment key={key}>{children}</Fragment>;}
      if(tag==='IMG'){const src=safeResourceUrl(el.getAttribute('src')??'');return src?<img key={key} src={src} alt={el.getAttribute('alt')??''} loading="lazy" referrerPolicy="no-referrer"/>:null;}
      if(tag==='BR'||tag==='HR')return createElement(tag.toLowerCase(),{key});
      const normalized=/^H[1-6]$/.test(tag)?'h3':tag.toLowerCase();
      return createElement(normalized,{key},children);
    }
    return Array.from(template.content.childNodes).map((node,i)=>walk(node,String(i)));
  },[value]);
  return <div className="min-w-0 overflow-x-auto whitespace-pre-wrap break-words text-[15px] leading-7 [overflow-wrap:anywhere] [&_a]:text-action-text [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-action [&_blockquote]:pl-4 [&_code]:font-mono [&_h3]:mb-2 [&_h3]:mt-5 [&_h3]:text-lg [&_h3]:font-semibold [&_img]:max-w-full [&_li]:my-1 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mb-3 [&_pre]:my-4 [&_pre]:overflow-x-auto [&_pre]:whitespace-pre [&_pre]:rounded-lg [&_pre]:bg-canvas [&_pre]:p-4 [&_table]:w-full [&_td]:border [&_td]:border-line [&_td]:p-2 [&_th]:border [&_th]:border-line [&_th]:p-2 [&_ul]:list-disc [&_ul]:pl-6">{content}</div>;
}
export function StudyLesson({task}:{task:LearningTask}){
  const sections=lessonSections(task);
  return <div className="space-y-5">
    {task.aim&&<section className="rounded-lg border border-line bg-surface-raised p-4"><h2 className="mb-2 font-semibold">Learning objective</h2><RichLesson value={task.aim}/></section>}
    {task.description&&<section className="space-y-2"><h2 className="text-lg font-semibold">Overview</h2><RichLesson value={task.description}/></section>}
    {sections.map((s,i)=><section key={i} className="border-t border-line pt-5"><h2 className="mb-3 text-xl font-semibold">{s.title}</h2><RichLesson value={s.content}/></section>)}
    {!task.description&&!task.aim&&!sections.length&&<State kind="empty" title="No lesson material yet" description="The topic is tracked, but study material has not been added."/>}
    {!!task.subtasks?.length&&<section className="border-t border-line pt-5"><h2 className="mb-3 font-semibold">Checklist</h2><ul className="space-y-2">{task.subtasks.map(s=><li key={s.id} className="flex gap-2 text-sm"><span aria-label={s.done?'Complete':'Not complete'}>{s.done?'✓':'○'}</span><span>{s.title}</span></li>)}</ul></section>}
    <section className="border-t border-line pt-5"><h2 className="mb-3 font-semibold">Resources</h2>{task.resources?.length?<ul className="space-y-2">{task.resources.map((r,i)=>{const url=safeResourceUrl(r);return <li key={i} className="break-words text-sm [overflow-wrap:anywhere]">{url?<a href={url} target="_blank" rel="noopener noreferrer" className="text-action-text underline">{r}</a>:r}</li>;})}</ul>:<p className="text-sm text-ink-muted">No resources added.</p>}</section>
    <Flashcards cards={task.flashcards??[]}/>
  </div>;
}
function Flashcards({cards}:{cards:NonNullable<LearningTask['flashcards']>}){
  const [index,setIndex]=useState(0),[answer,setAnswer]=useState(false);
  if(!cards.length)return null;
  const card=cards[index%cards.length];
  return <section className={panel+' space-y-3 p-4'}><div className="flex justify-between gap-2"><h2 className="font-semibold">Flashcards</h2><span className="font-mono text-xs text-ink-muted">{index%cards.length+1}/{cards.length}</span></div><button type="button" aria-pressed={answer} onClick={()=>setAnswer(v=>!v)} className="min-h-28 w-full rounded-lg border border-line bg-canvas p-4 text-left"><span className="block text-xs text-action-text">{answer?'Answer':'Question'}</span><span className="mt-2 block whitespace-pre-wrap break-words">{answer?card.answer:card.question}</span></button><div className="flex flex-wrap items-center justify-between gap-2"><button className="button-secondary text-sm" onClick={()=>{setIndex(n=>(n-1+cards.length)%cards.length);setAnswer(false);}}>Previous</button><button className="button-secondary text-sm" onClick={()=>setAnswer(v=>!v)}>{answer?'Show question':'Reveal answer'}</button><button className="button-secondary text-sm" onClick={()=>{setIndex(n=>(n+1)%cards.length);setAnswer(false);}}>Next</button></div></section>;
}
export function StudyPractice({task,admin}:{task:LearningTask;admin:boolean}){
  const exercises=exercisesFor(task),[index,setIndex]=useState(0);
  const exercise=exercises[Math.min(index,exercises.length-1)];
  if(!exercise)return <State kind="empty" title="No practice exercises yet" description="Only exercises saved for this topic are displayed."/>;
  return <div className="space-y-4">{exercises.length>1&&<label className="block text-sm font-medium">Exercise<select className={field+' mt-1'} value={index} onChange={e=>setIndex(Number(e.target.value))}>{exercises.map((ex,i)=><option key={i} value={i}>{i+1}. {ex.type} — {ex.prompt.slice(0,55)}</option>)}</select></label>}<Exercise key={index} taskId={task._id} exercise={exercise} admin={admin}/></div>;
}
function Exercise({taskId,exercise,admin}:{taskId:string;exercise:LearningExercise;admin:boolean}){
  return <div className="space-y-4"><div className="flex flex-wrap items-center gap-2 text-xs capitalize text-ink-muted"><span>{exercise.type}</span>{exercise.difficulty&&<span>· {exercise.difficulty}</span>}{exercise.language&&<span>· {exercise.language}</span>}</div><h2 className="text-xl font-semibold">Practice prompt</h2><RichLesson value={exercise.prompt}/>
    {exercise.type==='coding'||exercise.type==='debugging'?<Suspense fallback={<State kind="loading" title="Loading editor"/>}><CodeEditor taskId={taskId} exercise={exercise} isAdmin={admin}/></Suspense>:exercise.starterCode?<pre className="overflow-x-auto rounded-lg bg-canvas p-4 text-sm">{exercise.starterCode}</pre>:null}
    {exercise.expectedOutput&&<details className={panel+' p-4'}><summary className="cursor-pointer font-medium">Expected output</summary><pre className="mt-3 overflow-x-auto whitespace-pre-wrap break-words font-mono text-sm">{exercise.expectedOutput}</pre></details>}
    {!!exercise.testCases?.length&&<details className={panel+' p-4'}><summary className="cursor-pointer font-medium">Test cases ({exercise.testCases.length})</summary>{exercise.testCases.map((t,i)=><div className="mt-3 grid gap-2 border-t border-line pt-3 text-sm sm:grid-cols-2" key={i}><div><p className="text-xs text-ink-muted">Input</p><pre className="whitespace-pre-wrap break-words">{t.input}</pre></div><div><p className="text-xs text-ink-muted">Expected output</p><pre className="whitespace-pre-wrap break-words">{t.expectedOutput}</pre></div></div>)}</details>}
    {!!exercise.hints?.length&&<details className={panel+' p-4'}><summary className="cursor-pointer font-medium">Hints ({exercise.hints.length})</summary><ul className="mt-3 list-disc space-y-2 pl-5 text-sm">{exercise.hints.map((h,i)=><li key={i}>{h}</li>)}</ul></details>}
    {exercise.solution&&<details className={panel+' p-4'}><summary className="cursor-pointer font-medium">Solution</summary><RichLesson value={exercise.solution}/></details>}
  </div>;
}
