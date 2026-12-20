import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { Buffer } from 'node:buffer';
import { test } from 'node:test';
import ts from 'typescript';

const source=readFileSync(new URL('../src/utils/adminNavigation.ts',import.meta.url),'utf8');
const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {adminDestinations,adminSection,adminPath,matchCommands}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
test('overview default, all existing destinations, and learning route preserved',()=>{
 const items=adminDestinations();
 assert.equal(items.length,9);
 assert.equal(adminSection(null,items),'overview');
 assert.equal(adminSection('invalid',items),'overview');
 for(const item of items)assert.equal(adminSection(item.id,items),item.id);
 assert.equal(adminPath('learning'),'/admin/learning');
 assert.equal(adminPath('revisions'),'/admin/dashboard?tab=revisions');
 assert.equal(adminPath('skills'),'/admin/dashboard?tab=skills');
 assert.equal(adminPath('overview'),'/admin/dashboard');
});
test('visibility controls and case-insensitive command filtering',()=>{
 const items=adminDestinations(false,false);
 assert.equal(adminSection('settings',items),'overview');
 assert.equal(adminSection('learning',items),'overview');
 const commands=[{label:'Add skill',description:'Content'},{label:'Go to Inbox',description:'Navigation'},{label:'Publish now',description:'Public snapshot'}];
 assert.equal(matchCommands(commands,'ADD SKILL').length,1);
 assert.equal(matchCommands(commands,'snapshot')[0].label,'Publish now');
 assert.equal(matchCommands(commands,'unknown').length,0);
 assert.equal(matchCommands(commands,'').length,3);
});
