/* global process, URL, fetch, AbortSignal, console */
import { mkdir, readFile, writeFile, rename } from 'node:fs/promises';
import { resolve } from 'node:path';

const url=process.env.PUBLIC_SNAPSHOT_URL;
if (!url || new URL(url).protocol !== 'https:') throw new Error('Configure PUBLIC_SNAPSHOT_URL to the approved HTTPS Worker endpoint');
const response=await fetch(url,{signal:AbortSignal.timeout(15000),cache:'no-cache'});
if(!response.ok)throw new Error('Snapshot fetch failed: '+response.status);
const body=await response.json();
const record=v=>v&&typeof v==='object'&&!Array.isArray(v);
const expected=['schemaVersion','revision','generatedAt','settings','projects','experience','skills','learning'];
if(!record(body)||body.schemaVersion!==1||!Number.isSafeInteger(body.revision)||body.revision<1||!Number.isFinite(Date.parse(body.generatedAt))||Object.keys(body).some(k=>!expected.includes(k)))throw new Error('Invalid snapshot metadata');
if(!['projects','experience','skills'].every(k=>Array.isArray(body[k]))||!record(body.settings)||!record(body.learning)||!['plans','phases','tasks','progress'].every(k=>Array.isArray(body.learning[k])))throw new Error('Invalid snapshot shape');
const forbidden=new Set(['password','password_hash','otp','otp_hash','otpExpiry','admins','contacts','taskcomments','notes','learningsubmissions','dailylearninglogs','confidenceScore','contactPage','contactSettings','email','phone']);
function check(v){if(Array.isArray(v))v.forEach(check);else if(record(v))for(const [k,val] of Object.entries(v)){if(forbidden.has(k))throw new Error('Private snapshot field: '+k);check(val);}}
check(body);
if(body.learning.plans.some(p=>p.isPublic===false)||body.projects.some(p=>p.isPublic===false||p.isVisible===false))throw new Error('Hidden content detected');
const ids=new Set(body.learning.plans.map(p=>p._id));
if(body.learning.tasks.some(t=>!ids.has(t.planId))||body.learning.phases.some(p=>!ids.has(p.planId)))throw new Error('Orphaned learning document');
// Prevent the former current-role description from returning in a later refresh.
const clientPrefix='Leading full-stack development for client platforms, including major contributions to ';
const clientSuffix=', a business and personal development platform.';
body.experience=body.experience.map(item=>{
 const description=item?.description;
 return item?._id==='68810cfcfaa65a8308707585'&&typeof description==='string'&&description.length===clientPrefix.length+10+clientSuffix.length&&description.startsWith(clientPrefix)&&description.endsWith(clientSuffix)
  ?{...item,description:clientPrefix+'a business execution platform.'}:item;
});
const file=resolve('public/data/public.json');
try{const prev=JSON.parse(await readFile(file,'utf8'));if(Number.isSafeInteger(prev.revision)&&prev.revision>body.revision)throw new Error('Refusing to overwrite with an older revision');if(prev.revision===body.revision){console.log('Already current, revision '+body.revision);process.exit(0);}}catch(error){if(error.code!=='ENOENT')throw error;}
await mkdir(resolve('public/data'),{recursive:true});
await writeFile(file+'.tmp',JSON.stringify(body)+'\n');
await rename(file+'.tmp',file);
console.log('Public snapshot verified and saved, revision '+body.revision);
