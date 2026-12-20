import assert from 'node:assert/strict';
import {URL} from "node:url";
import {Buffer} from "node:buffer";
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
const source=readFileSync(new URL('../src/utils/adminInbox.ts',import.meta.url),'utf8');
const {flattenContacts,filterInbox,isUnread}=await import('data:text/javascript;base64,'+Buffer.from(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText).toString('base64'));
const messages=flattenContacts([{name:'Visitor',email:'visitor@example.test',messages:[
 {_id:'a',createdAt:'2026-01-01',message:'Hello',status:'pending'},
 {_id:'b',createdAt:'2026-02-01',message:'World',status:'replied'},
 {_id:'c',createdAt:'2026-03-01',message:'Archived',status:'pending',readAt:null,archivedAt:'2026-03-02'},
 {_id:'d',createdAt:'2026-04-01',message:'Read',status:'pending',readAt:'2026-04-02'}
]}]);
test('inbox filters exclude archives and keep legacy read states',()=>{
 assert.deepEqual(messages.map(isUnread),[true,false,true,false]);
 assert.deepEqual(filterInbox(messages,'','inbox','newest').map(x=>x._id),['d','b','a']);
 assert.deepEqual(filterInbox(messages,'','unread','newest').map(x=>x._id),['a']);
 assert.deepEqual(filterInbox(messages,'','archived','newest').map(x=>x._id),['c']);
 assert.deepEqual(filterInbox(messages,'','pending','oldest').map(x=>x._id),['a','d']);
 assert.deepEqual(filterInbox(messages,'WORLD','inbox','newest').map(x=>x._id),['b']);
});
