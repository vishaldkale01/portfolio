import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {URL} from 'node:url';
import {Buffer} from 'node:buffer';
import ts from 'typescript';
const source=readFileSync(new URL('../src/utils/adminSettings.ts',import.meta.url),'utf8');
const {normalizeSettings,settingsPatch,validateSettings}=await import('data:text/javascript;base64,'+Buffer.from(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText).toString('base64'));
test('settings patch is sparse and preserves unrelated groups',()=>{
 const base=normalizeSettings({homePage:{title:'Old'},visibility:{showAdmin:false},theme:{mode:'dark'}});
 assert.equal(base.visibility.showLearning,true);assert.equal(base.visibility.showAdmin,false);
 const draft={...base,homePage:{...base.homePage,title:'New'},visibility:{...base.visibility,showAdmin:true}};
 assert.deepEqual(settingsPatch(base,draft),{homePage:{title:'New'},visibility:{showAdmin:true}});
 assert.deepEqual(settingsPatch(base,base),{});assert.equal(draft.theme.mode,'dark');
});
test('validation rejects unsafe changed links and invalid contact email without blocking unrelated legacy values',()=>{
 const base=normalizeSettings({socialLinks:{github:'legacy'}});
 assert.equal(validateSettings(base,{}),null);
 assert.ok(validateSettings({...base,socialLinks:{...base.socialLinks,github:'javascript:alert(1)'}},{socialLinks:{github:'javascript:alert(1)'}}));
 assert.ok(validateSettings({...base,contactPage:{...base.contactPage,email:'invalid'}},{contactPage:{email:'invalid'}}));
 assert.equal(validateSettings(base,{homePage:{title:'New'}}),null);
});
