import assert from 'node:assert/strict';
import {URL} from 'node:url';
import {Buffer} from 'node:buffer';
import {setTimeout} from 'node:timers';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import ts from 'typescript';
const source=readFileSync(new URL('../src/utils/learningWorkspace.ts',import.meta.url),'utf8');
const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {issueGroup,learningView,issueReference,plainLearningText,learningIssues,filterIssues,issueCounts,loadLearningProjects}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
const plans=[{_id:'private',title:'Backend interviews',status:'active',isPublic:false},{_id:'old',title:'Old roadmap',status:'archived'}];
const tasks=['pending','not-started','in-progress','learning','practiced','revised','completed'].map((status,i)=>({_id:'task-'+i,title:i===1?'Redis Session':'Topic '+i,planId:'private',phaseId:'phase',status,priority:i===1?'high':undefined,notes:[{content:'retain'}]}));
const detail={plan:plans[0],phases:[{_id:'phase',title:'Caching'}],tasks};
const states={private:{status:'success',detail},old:{status:'success',detail:{plan:plans[1],phases:[],tasks:[{...tasks[0],_id:'archived-task',planId:'old'}]}}};
const filters={view:'issues',query:'',projectId:'',priority:'all',group:'all'};
test('maps all legacy statuses without changing source records or dropping private tasks',()=>{
 const before=JSON.stringify(states);
 assert.deepEqual(tasks.map(t=>issueGroup(t.status)),['backlog','todo','in-progress','in-progress','in-progress','in-progress','done']);
 assert.equal(issueGroup('unknown'),'backlog');
 const issues=learningIssues(plans,states);
 assert.equal(issues.length,8);
 assert.equal(issues[0].task,tasks[0]);assert.equal(issues[0].milestone,'Caching');
 assert.equal(JSON.stringify(states),before);
 assert.equal(issues[7].milestone,'No milestone');
 assert.equal(issueReference('task-12345678'),'LRN-12345678');
});
test('view, search, project, group and priority filters with correct completion',()=>{
 const issues=learningIssues(plans,states);
 const active=filterIssues(issues,filters);
 assert.deepEqual(issueCounts(active),{backlog:1,todo:1,'in-progress':4,done:1,total:7,percentage:14});
 assert.equal(filterIssues(issues,{...filters,view:'archive'}).length,1);
 assert.equal(filterIssues(issues,{...filters,view:'backlog'}).length,1);
 assert.equal(filterIssues(issues,{...filters,query:'REDIS caching',priority:'high',group:'todo',projectId:'private'}).length,1);
 assert.equal(filterIssues(issues,{...filters,projectId:'old'}).length,0);
 assert.equal(filterIssues(issues,{...filters,priority:'unset'}).length,6);
 assert.equal(issueCounts([]).percentage,0);
 assert.equal(learningView('legacy'),'issues');
 assert.equal(learningView('archive'),'archive');
 assert.equal(plainLearningText('<script>bad()</script><p>Hello&nbsp;world</p>'),'Hello world');
});
test('loads projects independently with limited concurrency, rejects invalid and failed details',async()=>{
 const list=Array.from({length:7},(_,i)=>({_id:String(i)}));let active=0,max=0;const found={};
 await loadLearningProjects(list,async id=>{
   active++;max=Math.max(max,active);await new Promise(r=>setTimeout(r,2));active--;
   if(id==='1')return {error:'offline',status:503};
   if(id==='2')throw Error('offline');
   if(id==='3')return {data:{plan:{_id:'wrong'},phases:[],tasks:[]}};
   return {data:{plan:{_id:id},phases:[],tasks:[]}};
 },(id,state)=>{found[id]=state},()=>true);
 assert.equal(max,3);assert.equal(Object.keys(found).length,7);
 assert.equal(found['0'].status,'success');for(const id of ['1','2','3'])assert.equal(found[id].status,'error');
});
test('invalidated request stops queued reads and ignores late responses',async()=>{
 let current=true;let calls=0;let reports=0;
 await loadLearningProjects(plans,async()=>{calls++;current=false;return {data:detail}},()=>reports++,()=>current,1);
 assert.equal(calls,1);assert.equal(reports,0);
});
test('legacy learning manager and public routes remain accessible behind appropriate routing',()=>{
 const router=readFileSync(new URL('../src/app/router/AppRoutes.tsx',import.meta.url),'utf8');
 assert.match(router,/path="\/admin\/learning"[\s\S]*?<ProtectedRoute>[\s\S]*?<AdminLearning/);
 for(const path of ['/learning','/learning/:id','/task/:taskId'])assert.ok(router.includes('path="'+path+'"'));
 const page=readFileSync(new URL('../src/pages/AdminLearning.tsx',import.meta.url),'utf8');
 assert.match(page,/params.get\('view'\)==='legacy'/);
 assert.ok(page.includes('LearningManager'));assert.ok(page.includes("params.get('view')==='manage'"));assert.doesNotMatch(router,/!legacy/);
});
