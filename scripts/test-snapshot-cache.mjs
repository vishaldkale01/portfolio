/* global URL, Response, EventTarget */
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Buffer} from 'node:buffer';
import ts from 'typescript';
const actual=JSON.parse(readFileSync(new URL('../public/data/public.json',import.meta.url),'utf8'));
const original=readFileSync(new URL('../src/utils/publicSnapshot.ts',import.meta.url),'utf8');
const js=ts.transpileModule(original.replaceAll('import.meta.env.VITE_PUBLIC_DATA_URL',"'https://example.test/data/public.json'").replaceAll('import.meta.env.BASE_URL',"'https://example.test/portfolio/'"),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
test('localStorage SWR, bundled fallback, endpoint projection, privacy and monotonic revision',async()=>{
 const origFetch=globalThis.fetch,origWindow=Object.getOwnPropertyDescriptor(globalThis,'window'),origStorage=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 const legacyKey='portfolio.public.v1:https://example.test/data/public.json';
 const legacy={...actual,experience:[{...actual.experience[0],description:'Legacy cached client entry'},...actual.experience.slice(1)]};
 const store=new Map([[legacyKey,JSON.stringify(legacy)]]);const win=new EventTarget();Object.defineProperty(globalThis,'window',{configurable:true,value:win});Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)}});
 const legacyDescription='Leading full-stack development for client platforms, including major contributions to ClientName, a business and personal development platform.';
 let workerFail=true;let revision=actual.revision;let calls=0;const json=v=>Response.json(v);
 globalThis.fetch=async url=>{
  if(String(url).includes('/portfolio/'))return json(actual);
  calls++;if(workerFail)return new Response(null,{status:503});
  return json({...actual,revision,experience:[{...actual.experience[0],description:legacyDescription},...actual.experience.slice(1)]});
 };
 try{
  const mod=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
  assert.equal(mod.validateSnapshot(actual),true);
  assert.equal(mod.validateSnapshot({...actual,contacts:[]}),false);
  const initial=await mod.getPublicSnapshot();
  assert.equal(initial.revision,actual.revision);
  assert.equal(initial.experience[0].description,actual.experience[0].description);
  assert.equal(store.has(legacyKey),false);
  assert.equal(calls,1);
  assert.equal(mod.selectSnapshot(actual,'/projects').length,6);
  assert.equal(mod.selectSnapshot(actual,'/learning/plans').length,9);
  const plan=actual.learning.plans[0];assert.ok(mod.selectSnapshot(actual,'/learning/plans/'+plan._id).tasks.length);
  workerFail=false;revision++;
  await mod.refreshSnapshot(true);
  assert.equal((await mod.getPublicSnapshot()).revision,revision);
  assert.deepEqual((await mod.getPublicSnapshot()).experience,actual.experience);
  assert.ok(store.size);
  revision--;
  await mod.refreshSnapshot(true);
  assert.equal((await mod.getPublicSnapshot()).revision,revision+1);
 }finally{
  globalThis.fetch=origFetch;
  if(origWindow)Object.defineProperty(globalThis,'window',origWindow);else delete globalThis.window;
  if(origStorage)Object.defineProperty(globalThis,'localStorage',origStorage);else delete globalThis.localStorage;
 }
});
