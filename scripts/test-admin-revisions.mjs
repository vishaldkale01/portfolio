import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {URL} from 'node:url';
import {Buffer} from 'node:buffer';
import ts from 'typescript';
const source=readFileSync(new URL('../src/utils/adminRevisions.ts',import.meta.url),'utf8');
const {canRestore,revisionCounts}=await import('data:text/javascript;base64,'+Buffer.from(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText).toString('base64'));
test('restore only older changed checkpoint with exact synced current revision',()=>{
 const detail={revision:2,current_revision:4,published_revision:4,records:[{status:'restore'},{status:'unchanged'}]};
 assert.equal(canRestore(detail,{revision:4,published_revision:4}),true);
 assert.equal(canRestore(detail,{revision:4,published_revision:3}),false);
 assert.equal(canRestore(detail,{revision:5,published_revision:5}),false);
 assert.equal(canRestore({...detail,revision:4},{revision:4,published_revision:4}),false);
 assert.equal(canRestore({...detail,records:[{status:'unchanged'}]},{revision:4,published_revision:4}),false);
 assert.deepEqual(revisionCounts(detail.records),{remove:0,restore:1,update:0,unchanged:1});
});
