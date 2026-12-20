import {useState} from 'react';
import {EditorContent,useEditor} from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {Node as TiptapNode,mergeAttributes} from '@tiptap/core';
import {learningApi,type LearningTask,type LessonSection} from '../../../utils/learningApi';
import type {IssueWrite} from '../../../types/learningWorkspace';
import {materialPatch,validateMaterial} from '../../../utils/learningManagement';
import {safeResourceUrl} from '../../../utils/learningIssueDetail';
import {Field,field,ManagerForm,secondary,requireData} from './ManagerForm';
import {ExerciseFields,ResourceFields} from './ExerciseFields';
const ImageBlock=TiptapNode.create({name:'imageBlock',group:'block',atom:true,addAttributes(){return {src:{default:null},alt:{default:''}};},parseHTML(){return [{tag:'img[src]'}];},renderHTML({HTMLAttributes}){return ['img',mergeAttributes(HTMLAttributes)];}});
function sanitized(value:string){
 const template=document.createElement('template');template.innerHTML=value;
 template.content.querySelectorAll('script,style,iframe,object,embed,svg,math,form,link,meta').forEach(el=>el.remove());
 template.content.querySelectorAll('*').forEach(el=>Array.from(el.attributes).forEach(a=>{if(a.name.startsWith('on')||['style','srcdoc','srcset'].includes(a.name)||(['href','src'].includes(a.name)&&!safeResourceUrl(a.value)))el.removeAttribute(a.name);}));
 return template.innerHTML;
}
function RichField({label,value,onChange}:{label:string;value:string;onChange:(value:string)=>void}){
 const [source,setSource]=useState(false);
 const editor=useEditor({extensions:[StarterKit.configure({link:{openOnClick:false,HTMLAttributes:{rel:'noopener noreferrer'}}}),ImageBlock],content:sanitized(value),editorProps:{attributes:{'aria-label':label,class:'min-h-32 break-words px-3 py-2 text-sm outline-none [&_pre]:overflow-x-auto [&_ul]:list-disc [&_ol]:list-decimal [&_li]:ml-5 [&_img]:max-w-full'}},onUpdate:({editor})=>onChange(editor.getHTML())});
 const insert=(image:boolean)=>{const link=window.prompt(image?'Image URL':'Video or link URL');const url=link?safeResourceUrl(link):null;if(!url||!editor)return;if(image)editor.chain().focus().insertContent({type:'imageBlock',attrs:{src:url,alt:'Learning visual'}}).run();else editor.chain().focus().insertContent({type:'text',text:'Watch video',marks:[{type:'link',attrs:{href:url}}]}).run();};
 return <div className="space-y-1"><p className="text-sm font-medium">{label}</p><div className="rounded-lg border border-line bg-canvas"><div className="flex flex-wrap gap-1 border-b border-line p-2">
 <button type="button" className={secondary} onClick={()=>{if(source)editor?.commands.setContent(sanitized(value),{emitUpdate:false});setSource(!source);}}>{source?'Visual':'HTML'}</button>
 {!source&&<>{([['Bold',()=>editor?.chain().focus().toggleBold().run()],['Italic',()=>editor?.chain().focus().toggleItalic().run()],['H2',()=>editor?.chain().focus().toggleHeading({level:2}).run()],['H3',()=>editor?.chain().focus().toggleHeading({level:3}).run()],['List',()=>editor?.chain().focus().toggleBulletList().run()],['Numbered',()=>editor?.chain().focus().toggleOrderedList().run()],['Quote',()=>editor?.chain().focus().toggleBlockquote().run()],['Code',()=>editor?.chain().focus().toggleCodeBlock().run()],['Image',()=>insert(true)],['Video/link',()=>insert(false)]] as [string,()=>unknown][]).map(([name,action])=><button key={name} type="button" className={secondary} onClick={action}>{name}</button>)}</>}
 </div>{source?<textarea aria-label={label+' HTML'} className={field+' font-mono'} rows={8} value={value} onChange={e=>onChange(e.target.value)}/>:<EditorContent editor={editor}/>}</div></div>;
}
const arrays=['exercises','resources','flashcards'] as const;
export default function MaterialEditor({task,onClose,onSaved}:{task:LearningTask;onClose:()=>void;onSaved:()=>void}){
 const [initial]=useState(()=>({description:task.description??'',aim:task.aim??'',pythonConcept:task.pythonConcept??'',tradingConcept:task.tradingConcept??'',projectConnection:task.projectConnection??'',lessonSections:task.lessonSections??[],confidenceScore:task.confidenceScore?.toString()??'',exercises:JSON.stringify(task.exercises?.length?task.exercises:task.exercise?[task.exercise]:[],null,2),resources:JSON.stringify(task.resources??[],null,2),flashcards:JSON.stringify(task.flashcards??[],null,2)}));
 const [draft,setDraft]=useState(initial);
 const [lessonKeys,setLessonKeys]=useState(()=>initial.lessonSections.map(()=>crypto.randomUUID()));
 const [section,setSection]=useState<'content'|'practice'|'resources'>('content');
 const change=<K extends keyof typeof draft>(key:K,value:typeof draft[K])=>setDraft(old=>({...old,[key]:value}));
 const lesson=(i:number,patch:Partial<LessonSection>)=>change('lessonSections',draft.lessonSections.map((s,n)=>n===i?{...s,...patch}:s));
 const save=async()=>{const patch:IssueWrite={};for(const key of ['description','aim','pythonConcept','tradingConcept','projectConnection'] as const)if(draft[key]!==initial[key])patch[key]=draft[key];
 if(draft.lessonSections!==initial.lessonSections){const error=validateMaterial('lessonSections',draft.lessonSections);if(error)throw new Error(error);patch.lessonSections=draft.lessonSections;}
 for(const key of arrays){if(draft[key]===initial[key])continue;let value;try{value=JSON.parse(draft[key]);}catch{throw new Error('Invalid '+key+' JSON.');}const error=validateMaterial(key,value);if(error)throw new Error(error);if(key==='exercises'){patch.exercises=value;patch.exercise=value[0];}else if(key==='resources')patch.resources=value;else patch.flashcards=value;}
 if(draft.confidenceScore!==initial.confidenceScore){const value=Number(draft.confidenceScore);if(!Number.isInteger(value)||value<1||value>5)throw new Error('Confidence must be 1–5.');patch.confidenceScore=value;}
 requireData(await learningApi.updateTask(task._id,materialPatch(task,patch)));};
 return <ManagerForm title="Edit learning materials" dirty={JSON.stringify(initial)!==JSON.stringify(draft)} onClose={onClose} onSaved={onSaved} save={save}>
 <p className="break-words text-sm text-ink-muted">{task.title}. Only edited fields are saved.</p>
 <nav aria-label="Material editor sections" className="flex flex-wrap gap-1">{(['content','practice','resources'] as const).map(x=><button key={x} type="button" aria-pressed={section===x} className={secondary+(section===x?' border-action text-action-text':'')} onClick={()=>setSection(x)}>{x}</button>)}</nav>
 {section==='content'&&<><RichField label="Description" value={draft.description} onChange={v=>change('description',v)}/><Field label="Aim"><textarea className={field} value={draft.aim} onChange={e=>change('aim',e.target.value)}/></Field>
 <div className="flex items-center justify-between"><h3 className="font-semibold">Lesson sections</h3><button type="button" className={secondary} onClick={()=>{setLessonKeys(keys=>[...keys,crypto.randomUUID()]);change('lessonSections',[...draft.lessonSections,{title:'',content:'',order:draft.lessonSections.length+1}]);}}>Add section</button></div>
 {draft.lessonSections.map((s,i)=><details key={lessonKeys[i]} className="space-y-3 rounded-lg border border-line p-3"><summary className="cursor-pointer break-words">{s.title||'New section'}</summary><Field label="Section title"><input className={field} value={s.title} onChange={e=>lesson(i,{title:e.target.value})}/></Field><RichField label="Section content" value={s.content} onChange={v=>lesson(i,{content:v})}/><button type="button" className={secondary+' text-status-danger'} onClick={()=>{setLessonKeys(keys=>keys.filter((_,n)=>n!==i));change('lessonSections',draft.lessonSections.filter((_,n)=>n!==i).map((s,n)=>({...s,order:n+1})));}}>Remove section</button></details>)}
 {(['pythonConcept','tradingConcept','projectConnection'] as const).map(key=><Field label={key} key={key}><textarea className={field} rows={3} value={draft[key]} onChange={e=>change(key,e.target.value)}/></Field>)}</>}
 {section==='practice'&&<><ExerciseFields value={draft.exercises} onChange={v=>change('exercises',v)}/><p className="text-xs text-ink-muted">Supports coding, reading, quiz, project and debugging exercises, including test cases, hints and solutions.</p><Field label="Confidence (1–5)"><input type="number" min={1} max={5} className={field} value={draft.confidenceScore} onChange={e=>change('confidenceScore',e.target.value)}/></Field></>}
 {section==='resources'&&<ResourceFields resources={draft.resources} flashcards={draft.flashcards} onResources={v=>change('resources',v)} onFlashcards={v=>change('flashcards',v)}/>}
 </ManagerForm>;
}
