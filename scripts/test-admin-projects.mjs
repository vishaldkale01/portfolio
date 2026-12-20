import {URL} from 'node:url';
import {Buffer} from 'node:buffer';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import ts from 'typescript';
const source=readFileSync(new URL('../src/utils/adminProjects.ts',import.meta.url),'utf8');
const {projectDraft,projectPatch,validateProject,filterAdminProjects,typeKey}=await import('data:text/javascript;base64,'+Buffer.from(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText).toString('base64'));
const record={_id:'id',title:'Legacy',description:'Test',techStack:['Node.js'],projectTypes:['custom'],startDate:'2025-01-01T00:00:00.000Z',isCurrentProject:true,githubLink:'https://github.com/example',progress:12};
test('unchanged legacy projects produce no patch; clearing link clears legacy alias',()=>{
 const initial=projectDraft(record);assert.deepEqual(projectPatch(initial,initial),{});
 assert.deepEqual(projectPatch({...initial,githubUrl:''},initial),{githubUrl:'',githubLink:''});
 assert.deepEqual(projectPatch({...initial,featured:true},initial),{featured:true});
});
test('validate dates and external URLs; stable type key and filtering',()=>{
 const initial=projectDraft(record);assert.equal(validateProject(initial),null);
 assert.ok(validateProject({...initial,endDate:'2024-01-01'}));
 assert.ok(validateProject({...initial,githubUrl:'javascript:alert(1)'}));
 assert.equal(typeKey('Platform Engineering'),'platform-engineering');
 assert.deepEqual(filterAdminProjects([record],'node','custom','active','name'),[record]);
 assert.deepEqual(filterAdminProjects([record],'wrong','','','name'),[]);
});
