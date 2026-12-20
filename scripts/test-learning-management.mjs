import {URL} from 'node:url';
import {Buffer} from 'node:buffer';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import ts from 'typescript';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const load=async p=>import('data:text/javascript;base64,'+Buffer.from(ts.transpileModule(read(p),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText).toString('base64'));
const {normalizePlanImport,normalizePhaseImport}=await load('src/utils/learningImports.ts');
const {materialPatch,validateMaterial,taskStatuses,parseExerciseDrafts}=await load('src/utils/learningManagement.ts');
test('legacy wrapped imports retain lesson, exercise test cases and concept data',()=>{
 const value={plan:{title:'Test',goals:['Goal'],status:'paused'},phases:[{title:'Phase',tasks:[{title:'Topic',status:'revised',pythonConcept:'Concept',lessonSections:[{title:'Lesson',content:'<p>Text</p>',order:1}],exercise:{type:'coding',prompt:'Code',testCases:[{input:'1',expectedOutput:'2'}]}}]}]};
 const result=normalizePlanImport(value);assert.equal(result.title,'Test');assert.equal(result.phases[0].tasks[0].status,'revised');assert.equal(result.phases[0].tasks[0].pythonConcept,'Concept');assert.deepEqual(result.phases[0].tasks[0].exercise.testCases,[{input:'1',expectedOutput:'2'}]);
 assert.ok(normalizePlanImport({title:'Bad',phases:[{title:'Phase',tasks:[{}]}]}).error);
 assert.ok(normalizePhaseImport({phase:{title:'Bad'},tasks:[]}).error);
});
test('material patch preserves all unrelated content and exact legacy status',()=>{
 const task={_id:'1',title:'Topic',status:'practiced',description:'<h2>Content</h2>',notes:[{content:'Private'}],exercise:{prompt:'Old'},labels:['x']};
 assert.deepEqual(materialPatch(task,{aim:'New'}),{aim:'New'});assert.deepEqual(materialPatch(task,{description:task.description}),{});assert.equal(taskStatuses.length,7);
 assert.equal(validateMaterial('lessonSections',[{title:'A',content:'B'}]),null);assert.ok(validateMaterial('lessonSections',[null]));assert.ok(validateMaterial('exercises',[{type:'invalid',prompt:'P'}]));
});
test('new manager retains protected legacy alias, moderation and partial-save safeguards',()=>{
 const page=read('src/pages/AdminLearning.tsx');assert.ok(page.includes("params.get('view')==='legacy'"));assert.ok(page.includes('LearningManager'));assert.doesNotMatch(page,/import\('\.\/LegacyAdminLearning'\)/);
 const imp=read('src/components/learning/management/ImportForm.tsx');assert.ok(imp.includes('setBlocked(true)'));assert.ok(imp.includes('records confirmed saved'));
 assert.ok(read('src/components/learning/workspace/IssueDiscussion.tsx').includes('commentApi.deleteComment'));
});

test('exercise JSON form protects incomplete and malformed drafts',()=>{
 assert.deepEqual(parseExerciseDrafts('[{"type":"coding","prompt":""}]'),[{type:'coding',prompt:''}]);
 for(const value of ['[null]','[42]','[{"prompt":42}]','[{"hints":"invalid"}]','{}','['])assert.equal(parseExerciseDrafts(value),null);
 assert.ok(parseExerciseDrafts('[{"type":"coding","prompt":"Topic","testCases":[{"input":"1","expectedOutput":"2"}]}]'));
});
