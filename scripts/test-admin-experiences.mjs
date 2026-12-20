import assert from 'node:assert/strict';
import {URL} from 'node:url';
import {Buffer} from 'node:buffer';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import ts from 'typescript';
const source=readFileSync(new URL('../src/utils/adminExperiences.ts',import.meta.url),'utf8');
const {experienceDraft,experiencePatch,validateExperience,filterExperiences,moveExperience}=await import('data:text/javascript;base64,'+Buffer.from(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText).toString('base64'));
const a={_id:'a',company:'Alpha',role:'Developer',description:'API',startDate:'2024-01-01T00:00:00Z',endDate:'2025-01-01T00:00:00Z',isCurrentRole:false,responsibilities:['Line one\nLine two'],technologies:['Python']};
const b={...a,_id:'b',company:'Beta',startDate:'2025-01-01T00:00:00Z',endDate:undefined,isCurrentRole:true,technologies:['Node']};
test('draft patches preserve legacy fields and multiline responsibilities',()=>{
 const initial=experienceDraft(a);assert.deepEqual(experiencePatch(initial,initial),{});
 assert.deepEqual(experiencePatch({...initial,role:'Engineer'},initial),{role:'Engineer'});
 assert.deepEqual(experiencePatch({...initial,isCurrentRole:true,endDate:null},initial),{isCurrentRole:true,endDate:null});
 assert.equal(validateExperience(initial),null);assert.ok(validateExperience({...initial,endDate:'2023-01-01'}));
 assert.ok(validateExperience({...initial,company:' '}));
});
test('search filters and public display order use complete timeline',()=>{
 assert.deepEqual(filterExperiences([a,b],'','all','manual').map(x=>x._id),['b','a']);
 assert.deepEqual(filterExperiences([{...a,displayOrder:0},{...b,displayOrder:1}],'','all','manual').map(x=>x._id),['a','b']);
 assert.deepEqual(filterExperiences([a,b],'node','current','company').map(x=>x._id),['b']);
 assert.deepEqual(filterExperiences([a,b],'','past','newest').map(x=>x._id),['a']);
 assert.deepEqual(moveExperience([a,b],'a',1),['b','a']);assert.equal(moveExperience([a,b],'a',-1),null);
});
