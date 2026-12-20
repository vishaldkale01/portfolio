import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {URL} from 'node:url';
import {Buffer} from 'node:buffer';
import {test} from 'node:test';
import ts from 'typescript';
const source=readFileSync(new URL('../src/utils/learningIssueDetail.ts',import.meta.url),'utf8');
const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {subtaskPatch,taskMaterials,safeResourceUrl,commentList,readableLearningText}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
test('checklist patch changes only one subtask and never overwrites material, status or notes',()=>{
 const task={status:'practiced',notes:[{content:'private'}],lessonSections:[{content:'lesson'}],subtasks:[{id:'a',title:'A',done:false},{id:'b',title:'B',done:true}]};
 const before=JSON.stringify(task);
 assert.deepEqual(subtaskPatch(task,'a',true),{subtasks:[{id:'a',title:'A',done:true},{id:'b',title:'B',done:true}]});
 assert.equal(subtaskPatch(task,'a',false),null);assert.equal(subtaskPatch(task,'missing',true),null);assert.equal(JSON.stringify(task),before);
});
test('material projection preserves legacy exercise, aim, notes isolation and order',()=>{
 const task={aim:'Aim',lessonSections:[{title:'B',order:2},{title:'A',order:1}],exercise:{prompt:'Legacy'},exercises:[],pythonConcept:'Python',notes:[{content:'private'}],resources:['https://example.com'],flashcards:[{question:'Q',answer:'A'}]};
 const before=JSON.stringify(task);const m=taskMaterials(task);
 assert.deepEqual(m.lessons.map(x=>x.title),['A','B']);assert.equal(m.exercises[0].prompt,'Legacy');assert.equal(m.legacy[0].content,'Python');assert.equal(m.aim,'Aim');assert.equal('notes' in m,false);assert.equal(JSON.stringify(task),before);
 assert.equal(taskMaterials({}).exercises.length,0);
});
test('resource URLs reject unsafe schemes and credentials; plain code is preserved',()=>{
 assert.equal(safeResourceUrl('https://example.com/docs'),'https://example.com/docs');
 for(const input of ['javascript:alert(1)','data:text/html,hi','file:///tmp/a','https://u:p@example.com','notes only'])assert.equal(safeResourceUrl(input),null);
 assert.equal(readableLearningText('if (a < b) {\n  return true;\n}'),'if (a < b) {\n  return true;\n}');
});
test('comment list accepts actual wrapped response and rejects invalid data',()=>{
 const c={_id:'1',content:'Guest comment',author:'QA',createdAt:'2026-12-20',isAdminComment:false};
 assert.deepEqual(commentList({data:[c]}),[c]);assert.deepEqual(commentList([]),[]);assert.equal(commentList({data:[{...c,isAdminComment:undefined}]}),null);assert.equal(commentList({error:'failed'}),null);
});
test('drawer exposes preserved legacy and public routes, private notes and authenticated reply',()=>{
 const read=p=>readFileSync(new URL('../src/components/learning/workspace/'+p,import.meta.url),'utf8');
 assert.match(read('IssueDetailDrawer.tsx'),/admin\/learning\?view=manage/);assert.match(read('IssueDetailDrawer.tsx'),/\/task\//);
 assert.match(read('IssueDiscussion.tsx'),/commentApi.addAdminComment/);assert.match(read('LearningWorkspace.tsx'),/learningApi.addTaskNote/);
 assert.doesNotMatch(read('IssueMaterials.tsx'),/dangerouslySetInnerHTML/);
});
