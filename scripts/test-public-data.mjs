/* global process, URL */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,readFileSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const script=fileURLToPath(new URL('./refresh-public-data.mjs',import.meta.url));
const actual=JSON.parse(readFileSync(new URL('../public/data/public.json',import.meta.url),'utf8'));
test('refresh writes valid data, rejects hidden/private/older revisions and preserves prior fallback',()=>{
 const dir=mkdtempSync(join(tmpdir(),'portfolio-fallback-'));
 const mock=join(dir,'mock.mjs');
 mkdirSync(join(dir,'public/data'),{recursive:true});
 const dest=join(dir,'public/data/public.json');
 const run=(snapshot,status=200)=>{
  writeFileSync(mock,'globalThis.fetch=async()=>new Response('+JSON.stringify(JSON.stringify(snapshot))+',{status:'+status+'});');
  return spawnSync(process.execPath,['--import',mock,script],{cwd:dir,env:{...process.env,PUBLIC_SNAPSHOT_URL:'https://example.test/snapshot'},encoding:'utf8'});
 };
 try {
  assert.equal(run(actual).status,0);const before=readFileSync(dest,'utf8');
  assert.equal(JSON.parse(before).revision,actual.revision);
  assert.notEqual(run({...actual,revision:actual.revision+1,contacts:[{email:'private@example.test'}]}).status,0);
  assert.notEqual(run({...actual,revision:actual.revision+1,projects:[{isVisible:false}]}).status,0);
  assert.notEqual(run({...actual,revision:actual.revision-1}).status,0);
  assert.notEqual(run(actual,503).status,0);
  assert.equal(readFileSync(dest,'utf8'),before);
  const legacy='Leading full-stack development for client platforms, including major contributions to ClientName, a business and personal development platform.';
  assert.equal(run({...actual,revision:actual.revision+1,experience:actual.experience.map((entry,index)=>index===0?{...entry,description:legacy}:entry)}).status,0);
  const refreshed=JSON.parse(readFileSync(dest,'utf8'));
  assert.equal(refreshed.revision,actual.revision+1);
  assert.deepEqual(refreshed.experience,actual.experience);
 } finally{rmSync(dir,{recursive:true,force:true});}
});
