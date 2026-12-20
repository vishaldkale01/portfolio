import type {LearningTask} from '../../../utils/learningApi';
import {readableLearningText,safeResourceUrl,taskMaterials} from '../../../utils/learningIssueDetail';

export function LearningText({value}:{value?:string}){
 return <div className="whitespace-pre-wrap break-words text-sm leading-relaxed text-ink-muted [overflow-wrap:anywhere]">{readableLearningText(value)}</div>;
}
const detailClass='rounded-lg border border-line bg-canvas p-3';
export function IssueMaterials({task}:{task:LearningTask}){
 const materials=taskMaterials(task);
 const {aim,lessons,legacy,exercises,resources,flashcards}=materials;
 if(!aim&&!lessons.length&&!legacy.length&&!exercises.length&&!resources.length&&!flashcards.length)return <p className="text-sm text-ink-muted">No study materials yet. Add them in the learning manager.</p>;
 return <div className="space-y-4">
  {aim&&<section><h4 className="mb-1 font-semibold">Objective</h4><LearningText value={aim}/></section>}
  {!!(lessons.length+legacy.length)&&<section className="space-y-2"><h4 className="font-semibold">Learning content</h4>{[...lessons,...legacy].map((section,i)=><details key={i} className={detailClass}><summary className="min-h-11 cursor-pointer break-words py-2 text-sm font-medium">{section.title}</summary><LearningText value={section.content}/></details>)}</section>}
  {!!exercises.length&&<section className="space-y-2"><h4 className="font-semibold">Exercises</h4>{exercises.map((item,i)=><details key={i} className={detailClass}><summary className="min-h-11 cursor-pointer py-2 text-sm font-medium">Exercise {i+1} · {item.type}{item.language?' · '+item.language:''}</summary><div className="space-y-3"><LearningText value={item.prompt}/>{item.starterCode&&<pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-lg bg-surface p-3 font-mono text-xs">{item.starterCode}</pre>}{item.expectedOutput&&<div><h5 className="text-xs font-semibold">Expected output</h5><LearningText value={item.expectedOutput}/></div>}{!!item.testCases?.length&&<div><h5 className="text-xs font-semibold">Test cases</h5><ul className="space-y-2">{item.testCases.map((test,j)=><li key={j} className="break-words text-xs"><span className="font-semibold">Input: </span>{test.input}<br/><span className="font-semibold">Expected: </span>{test.expectedOutput}</li>)}</ul></div>}{!!item.hints?.length&&<details><summary className="cursor-pointer text-sm font-medium">Hints</summary><ul className="list-disc pl-4">{item.hints.map((hint,j)=><li key={j}><LearningText value={hint}/></li>)}</ul></details>}{item.solution&&<details><summary className="cursor-pointer text-sm font-medium">Solution</summary><LearningText value={item.solution}/></details>}</div></details>)}</section>}
  {!!resources.length&&<section><h4 className="mb-2 font-semibold">Resources</h4><ul className="space-y-2">{resources.map((resource,i)=>{const href=safeResourceUrl(resource);return <li key={i} className="break-words text-sm [overflow-wrap:anywhere]">{href?<a className="text-action-text underline" href={href} target="_blank" rel="noopener noreferrer">{resource}</a>:<LearningText value={resource}/>}</li>;})}</ul></section>}
  {!!flashcards.length&&<section className="space-y-2"><h4 className="font-semibold">Existing flashcards</h4>{flashcards.map((card,i)=><details key={i} className={detailClass}><summary className="min-h-11 cursor-pointer break-words py-2 text-sm font-medium">{readableLearningText(card.question)}</summary><LearningText value={card.answer}/></details>)}</section>}
 </div>;
}
