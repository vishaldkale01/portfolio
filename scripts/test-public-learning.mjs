import {URL} from "node:url";
import {Buffer} from "node:buffer";
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import ts from 'typescript';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const {groupTasks,completion,filterTasks,statusOptions,lessonSections,exercisesFor,newLog,duration,isMeaningfulPublicConcept}=await import('data:text/javascript;base64,'+Buffer.from(ts.transpileModule(read('src/utils/publicLearning.ts'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText).toString('base64'));
const task=(id,status,phaseId,order)=>({_id:id,title:id,status,phaseId,order,createdAt:'2026-01-01'});
test('grouping preserves unassigned and orphaned topics, ordering and exact completion',()=>{
 const detail={phases:[{_id:'b',order:2},{_id:'a',order:1}],tasks:[task('late','learning','a',3),task('done','completed','a',1),task('loose','pending',undefined,1),task('orphan','revised','missing',2),task('prac','practiced','b',1)]};
 const groups=groupTasks(detail);assert.deepEqual(groups.map(g=>g.tasks.map(t=>t._id)),[['done','late'],['prac'],['loose','orphan']]);assert.deepEqual(completion(groups.flatMap(g=>g.tasks)),{completed:1,total:5,percentage:20});assert.equal(completion([]).percentage,0);assert.equal(detail.tasks[0]._id,'late');
});
test('all seven stored statuses and search filters remain distinguishable',()=>{
 assert.deepEqual(statusOptions.map(s=>s.value),['pending','not-started','in-progress','learning','practiced','revised','completed']);
 const items=[task('Node Event Loop','completed'),task('Node Streams','revised'),task('SQL','pending')];
 assert.deepEqual(filterTasks(items,'node','open').map(t=>t.title),['Node Streams']);assert.equal(filterTasks(items,'','completed').length,1);
});
test('actual stored lesson and exercise content is retained; missing content is not fabricated',()=>{
 const input={lessonSections:[{title:'Later',content:'B',order:2},{title:'First',content:'A',order:1}],pythonConcept:'Legacy',tradingConcept:'A',exercises:[{type:'quiz',prompt:'Quiz',order:2},{type:'coding',prompt:'Code',order:1,testCases:[{input:'x',expectedOutput:'y'}]}]};
 assert.deepEqual(lessonSections(input).map(s=>s.content),['A','B','Legacy']);assert.equal(exercisesFor(input)[0].testCases[0].expectedOutput,'y');assert.deepEqual(exercisesFor({}),[]);assert.deepEqual(exercisesFor({exercise:{prompt:'old'}}),[{prompt:'old'}]);
 assert.equal(newLog({confidenceScore:4}).confidenceScore,'4');assert.equal(newLog({}).lessonSummary,'');assert.equal(duration(3660),'1h 1m');
});
test('generic lesson labels are not presented as public learning concepts',()=>{
 assert.equal(isMeaningfulPublicConcept('Concept'),false);
 assert.equal(isMeaningfulPublicConcept(' Practice   Goal '),false);
 assert.equal(isMeaningfulPublicConcept('Project Connection'),false);
 assert.equal(isMeaningfulPublicConcept('Event Loop'),true);
 assert.equal(isMeaningfulPublicConcept('Closures and lexical scope'),true);
});
test('public snapshot lookup, protected writes, real strict gate and safe rich rendering remain wired',()=>{
 const hook=read('src/hooks/usePublicLearning.ts');assert.ok(hook.includes('getPublicSnapshot'));assert.ok(hook.includes('snap.learning.tasks.find'));assert.ok(hook.includes('loadLearningProjects'));
 const task=read('src/pages/TaskDetail.tsx');assert.ok(task.includes('admin&&<div id="study-controls"'));assert.ok(task.includes('ArrowRight'));assert.ok(task.includes('visited.includes'));assert.ok(task.includes('admin?<StudyLesson task={task}/>:<PublicLearningEvidence task={task}/>'));assert.ok(task.includes("task.totalTimeSpent>0"));
 const content=read('src/components/learning/public/StudyContent.tsx');assert.doesNotMatch(content,/dangerouslySetInnerHTML|DEFAULT_CODE_EXERCISE/);assert.ok(content.includes('safeResourceUrl'));assert.ok(content.includes('blocked.has(tag)'));
 const evidence=read('src/components/learning/public/PublicLearningEvidence.tsx');assert.doesNotMatch(evidence,/dangerouslySetInnerHTML|pythonConcept|tradingConcept|flashcards|exercises/);assert.ok(evidence.includes('What I learned'));assert.ok(evidence.includes('Key concepts'));assert.ok(evidence.includes('Practical application'));assert.ok(evidence.includes('safeResourceUrl'));
 const discussion=read('src/components/learning/public/StudyDiscussion.tsx');assert.ok(discussion.includes('commentApi.addComment'));assert.ok(discussion.includes('commentApi.addAdminComment'));
 assert.ok(JSON.parse(read('package.json')).scripts.build.includes('tsconfig.app.json'));
});
test('admin context changes remount roadmap and confidence draft retains confirmed value',()=>{
 const plan=read('src/pages/PlanDetail.tsx');assert.ok(plan.includes("key={id+'-'+isAuthenticated}"));assert.ok(plan.includes('readPlan(id,isAuthenticated)'));
 const controls=read('src/components/learning/public/StudyControls.tsx');assert.ok(controls.includes('newLog({...task,confidenceScore:Number(draft.confidenceScore)})'));
 const editor=read('src/components/learning/CodeExerciseEditor.tsx');assert.ok(editor.includes('JSON.stringify(item)'));assert.ok(editor.includes('temporary browser worker'));
});
