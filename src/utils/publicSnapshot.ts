import type { PublicSnapshot } from '../types/publicSnapshot';
const source = import.meta.env.VITE_PUBLIC_DATA_URL as string|undefined;
export const snapshotEnabled=Boolean(source);
const oldKey='portfolio.public.v1:'+source;
const key='portfolio.public.v2:'+source;
// Discard the previous cached public snapshot after the privacy correction.
if(typeof window!=='undefined'&&snapshotEnabled){try{localStorage.removeItem(oldKey);}catch{/* storage unavailable */}}
export const SNAPSHOT_UPDATED='portfolio:snapshot-updated';
let current:PublicSnapshot|undefined;
let inFlight:Promise<PublicSnapshot|undefined>|undefined;
let lastAttempt=0;
let coldStart:Promise<PublicSnapshot|undefined>|undefined;
const isRecord=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const forbidden=new Set(['password','password_hash','otp','otp_hash','admins','contacts','notes','contactPage','contactSettings','email','phone','learningsubmissions','dailylearninglogs']);
function recordHasPrivate(value:unknown):boolean {
 if(Array.isArray(value))return value.some(recordHasPrivate);
 if(!isRecord(value))return false;

 return Object.entries(value).some(([k,v])=>forbidden.has(k)||recordHasPrivate(v));
}
export function validateSnapshot(v:unknown):v is PublicSnapshot {
 if(!isRecord(v)||v.schemaVersion!==1||!Number.isSafeInteger(v.revision)||Number(v.revision)<1||typeof v.generatedAt!=='string'||!Number.isFinite(Date.parse(v.generatedAt)))return false;
 if(!Array.isArray(v.projects)||!Array.isArray(v.experience)||!Array.isArray(v.skills)||!isRecord(v.learning))return false;
 if(recordHasPrivate(v))return false;
 if(v.settings!==null&&v.settings!==undefined&&(!isRecord(v.settings)||!isRecord(v.settings.homePage)||!isRecord(v.settings.visibility)||!isRecord(v.settings.socialLinks)))return false;
 return ['plans','phases','tasks','progress'].every(k=>Array.isArray((v.learning as Record<string,unknown>)[k]));
}
// Preserve newer edits; normalize only the former current-role description's known shape.
function neutralizeLegacyClient(snapshot:PublicSnapshot):PublicSnapshot {
 const prefix='Leading full-stack development for client platforms, including major contributions to ';
 const suffix=', a business and personal development platform.';
 let changed=false;
 const experience=snapshot.experience.map(item=>{
  const description=item?.description;
  if(item?._id!=='68810cfcfaa65a8308707585'||typeof description!=='string'||description.length!==prefix.length+10+suffix.length||!description.startsWith(prefix)||!description.endsWith(suffix))return item;
  changed=true;
  return {...item,description:prefix+'a business execution platform.'};
 });
 return changed?{...snapshot,experience}:snapshot;
}
function stored(){
 try{const value=JSON.parse(localStorage.getItem(key)||'null');return validateSnapshot(value)?neutralizeLegacyClient(value):undefined;}catch{return undefined;}
}
function apply(value:PublicSnapshot,persist=true){
 if(current&&value.revision<current.revision)return;
 const changed=!current||value.revision>current.revision;
 current=value;
 if(persist)try{localStorage.setItem(key,JSON.stringify(value));}catch{/* storage unavailable */}
 if(changed){window.dispatchEvent(new CustomEvent(SNAPSHOT_UPDATED,{detail:value}));if(value.settings)window.dispatchEvent(new CustomEvent('settings:updated',{detail:value.settings}));}
}
async function fetchSnapshot(url:string):Promise<PublicSnapshot>{
 const ctrl=new AbortController();const timeout=setTimeout(()=>ctrl.abort(),8000);
 try{const r=await fetch(url,{signal:ctrl.signal,cache:'no-cache'});if(!r.ok)throw Error('Snapshot unavailable');const s:unknown=await r.json();if(!validateSnapshot(s))throw Error('Invalid snapshot');return neutralizeLegacyClient(s);}finally{clearTimeout(timeout);}
}
export function refreshSnapshot(force=false):Promise<PublicSnapshot|undefined>{
 if(!source)return Promise.resolve(undefined);
 if(inFlight)return inFlight;
 if(!force&&Date.now()-lastAttempt<30_000&&current)return Promise.resolve(current);
 lastAttempt=Date.now();
 inFlight=(async()=>{try{apply(await fetchSnapshot(source));}catch{/* keep current or let cold-start bundled fallback resolve */}return current;})().finally(()=>{inFlight=undefined});
 return inFlight;
}
export async function getPublicSnapshot(){
 if(!snapshotEnabled)return undefined;
 if(current){void refreshSnapshot();return current;}
 if(coldStart)return coldStart;
 current=stored();
 if(current){void refreshSnapshot();return current;}
 // Share the entire cold-start operation, including storage lookup and
 // fallback resolution, across concurrent consumers.
 const remote=refreshSnapshot();
 const bundled=fetchSnapshot(import.meta.env.BASE_URL+'data/public.json').then(s=>{apply(s,false);return current;}).catch(()=>undefined);
 coldStart=(async()=>{
  const first=await Promise.race([remote,bundled]);
  return first??(await remote)??(await bundled);
 })().finally(()=>{coldStart=undefined});
 return coldStart;
}
export function snapshotEndpoint(endpoint:string):boolean{
 return ['/projects','/projects/current','/experiences','/experiences/current','/skills','/settings','/learning/plans'].includes(endpoint)||/^\/learning\/plans\/[a-f0-9]{24}$/i.test(endpoint)||/^\/skills\/category\//.test(endpoint);
}
export function selectSnapshot(s:PublicSnapshot,endpoint:string):unknown {
 switch(endpoint){
 case '/projects':return s.projects;
 case '/projects/current':return s.projects.filter(p=>p.isCurrentProject);
 case '/experiences':return s.experience;
 case '/experiences/current':return [...s.experience].sort((a,b)=>String(b.startDate??'').localeCompare(String(a.startDate??''))).find(p=>p.isCurrentRole)??null;
 case '/skills':return s.skills;
 case '/settings':return s.settings??undefined;
 case '/learning/plans':return s.learning.plans;
 }
 if(endpoint.startsWith('/skills/category/'))return s.skills.filter(p=>p.category===decodeURIComponent(endpoint.slice('/skills/category/'.length)));
 if(/^\/learning\/plans\/[a-f0-9]{24}$/i.test(endpoint)){
  const id=endpoint.split('/').pop();const plan=s.learning.plans.find(p=>p._id===id);if(!plan)return null;
  return {plan,phases:s.learning.phases.filter(p=>p.planId===id),tasks:s.learning.tasks.filter(t=>t.planId===id)};
 }
 return undefined;
}
if(typeof window!=='undefined'&&snapshotEnabled){
 window.addEventListener('focus',()=>void refreshSnapshot());
 window.addEventListener('storage',e=>{if(e.key===key){const s=stored();if(s)apply(s,false);}});
}
