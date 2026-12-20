import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {URL} from 'node:url';
import {Buffer} from 'node:buffer';
import {test} from 'node:test';
import ts from 'typescript';
const transpile=(file)=>ts.transpileModule(readFileSync(new URL(file,import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const url=js=>'data:text/javascript;base64,'+Buffer.from(js).toString('base64');
const workspace=url(transpile('../src/utils/learningWorkspace.ts'));
const {issueDraft,issuePayload,issueDraftError}=await import(url(transpile('../src/utils/learningIssueEditor.ts').replace("'./learningWorkspace'",JSON.stringify(workspace))));
const issue={group:'in-progress',task:{_id:'test',planId:'plan',phaseId:'phase',title:'Study',status:'practiced',description:'<p>Formatted</p>',notes:[{content:'secret'}],labels:['Redis'],subtasks:[{id:'a',title:'Read',done:false}]}};
test('new issue uses existing task write shape and backlog mapping',()=>{
 const initial=issueDraft(undefined,'plan','backlog');const draft={...initial,title:' Study Redis ',labels:'Redis, backend, redis',subtasks:[{id:'1',title:' Read ',done:false}]};
 assert.equal(issueDraftError(draft),null);
 const patch=issuePayload(draft,initial);
 assert.equal(patch.status,'pending');assert.equal(patch.planId,'plan');assert.equal(patch.title,'Study Redis');assert.deepEqual(patch.labels,['redis','backend']);assert.deepEqual(patch.subtasks,[{id:'1',title:'Read',done:false}]);
});
test('editing metadata does not flatten original status, formatted description or legacy fields',()=>{
 const initial=issueDraft(issue);const original=JSON.stringify(issue);
 assert.deepEqual(issuePayload(initial,initial,issue),{});
 const draft={...initial,title:'Updated',subtasks:[{...initial.subtasks[0],done:true}]};
 assert.deepEqual(issuePayload(draft,initial,issue),{title:'Updated',subtasks:[{id:'a',title:'Read',done:true}]});
 assert.equal(JSON.stringify(issue),original);
 assert.deepEqual(issuePayload({...initial,group:'done',phaseId:'',dueDate:'2026-12-20'},initial,issue),{phaseId:null,status:'completed',dueDate:'2026-12-20'});
});
test('draft validation detects missing project/title, oversize labels and subtasks',()=>{
 const draft=issueDraft(undefined,'plan');
 assert.ok(issueDraftError(draft));
 assert.ok(issueDraftError({...draft,title:'x',planId:''}));
 assert.ok(issueDraftError({...draft,title:'x',labels:'a'.repeat(41)}));
 assert.ok(issueDraftError({...draft,title:'x',subtasks:[{id:'x',title:' ',done:false}]}));
});
