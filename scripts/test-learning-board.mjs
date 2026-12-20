import assert from 'node:assert/strict';
import {URL} from 'node:url';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {Buffer} from 'node:buffer';
import ts from 'typescript';
const source=readFileSync(new URL('../src/utils/learningWorkspace.ts',import.meta.url),'utf8');
const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {boardColumns,boardMove,filterIssues,learningView,groupStatus,issueCounts}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
const plan={_id:'p',title:'Backend',status:'active'};
const issues=[
 {task:{_id:'a',title:'Redis',status:'pending',labels:['Cache']},plan,group:'backlog',milestone:'No milestone'},
 {task:{_id:'b',title:'Kafka',status:'not-started',phaseId:'one',labels:['Messaging']},plan,group:'todo',milestone:'Messaging'},
 {task:{_id:'c',title:'Node',status:'practiced',phaseId:'one',labels:['Cache']},plan,group:'in-progress',milestone:'Messaging'},
 {task:{_id:'d',title:'API',status:'completed',phaseId:'two'},plan,group:'done',milestone:'HTTP'},
 {task:{_id:'e',title:'Legacy',status:'completed'},plan:{...plan,status:'archived'},group:'done',milestone:'No milestone'}
];
const filters={view:'board',query:'',projectId:'',priority:'all',group:'all'};
test('board has four ordered columns and does not expose archived issues',()=>{
 const before=JSON.stringify(issues);
 assert.deepEqual(boardColumns(issues).map(c=>[c.group,c.issues.length]),[['backlog',1],['todo',1],['in-progress',1],['done',1]]);
 assert.equal(JSON.stringify(issues),before);
 assert.equal(learningView('board'),'board');
 assert.deepEqual(boardColumns([]).map(c=>c.issues.length),[0,0,0,0]);
});
test('moves resolve only visible active tasks and never rewrite equivalent legacy status',()=>{
 assert.equal(boardMove(issues,'c','in-progress'),undefined);
 assert.equal(boardMove(issues,'e','todo'),undefined);
 assert.equal(boardMove(issues,'missing','todo'),undefined);
 assert.equal(boardMove(issues,'c','done'),issues[2]);
 assert.equal(groupStatus('done'),'completed');
 assert.equal(issues[2].task.status,'practiced');
});
test('project, milestone, unassigned and exact label filters compose',()=>{
 assert.deepEqual(filterIssues(issues,{...filters,projectId:'p',milestoneId:'one',label:'Cache'}).map(i=>i.task._id),['c']);
 assert.deepEqual(filterIssues(issues,{...filters,milestoneId:'unassigned'}).map(i=>i.task._id),['a']);
 assert.equal(filterIssues(issues,{...filters,label:'cache'}).length,0);
 assert.equal(issueCounts(filterIssues(issues,filters)).percentage,25);
});
test('board offers a keyboard and touch status control and keeps existing API flow',()=>{
 const board=readFileSync(new URL('../src/components/learning/workspace/LearningBoard.tsx',import.meta.url),'utf8');
 const workspace=readFileSync(new URL('../src/components/learning/workspace/LearningWorkspace.tsx',import.meta.url),'utf8');
 assert.match(board,/<select disabled=\{busy\}/);
 assert.match(board,/onDrop=/);
 assert.match(workspace,/learningApi.updateTask\(issue.task._id,patch\)/);
 assert.match(workspace,/patchIssue\(issue,\{status:groupStatus\(next\)\}\)/);
});
