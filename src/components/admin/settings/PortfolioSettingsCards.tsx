import type {PortfolioSettings} from '../../../types/adminSettings';
import {Field} from '../../ui/Field';
import {SettingsCard} from './SettingsCard';

function TextField({label,value,onChange,type='text',multiline=false,hint}:{label:string;value:string;onChange:(v:string)=>void;type?:string;multiline?:boolean;hint?:string}){
 return <Field label={label} hint={hint}>{attrs=>multiline?<textarea {...attrs} rows={3} value={value} onChange={e=>onChange(e.target.value)}/>:<input {...attrs} type={type} value={value} onChange={e=>onChange(e.target.value)}/>}</Field>;
}
function Toggle({label,hint,checked,onChange}:{label:string;hint?:string;checked:boolean;onChange:(value:boolean)=>void}){
 return <label className="flex min-h-14 cursor-pointer items-center justify-between gap-3 rounded-lg border border-line p-3"><span className="min-w-0"><span className="block text-sm font-semibold">{label}</span>{hint&&<span className="block text-xs text-ink-muted">{hint}</span>}</span><input type="checkbox" checked={checked} onChange={e=>onChange(e.target.checked)} className="h-5 w-5 shrink-0 accent-action"/></label>;
}
export function PortfolioSettingsCards({draft,onChange,disabled}:{draft:PortfolioSettings;onChange:(v:PortfolioSettings)=>void;disabled:boolean}){
 const update=<K extends 'homePage'|'contactPage'|'visibility'|'socialLinks'>(section:K,patch:Partial<PortfolioSettings[K]>)=>onChange({...draft,[section]:{...draft[section],...patch}});
 return <fieldset disabled={disabled} className="min-w-0 space-y-4">
  <SettingsCard id="profile" title="Profile & home" description="Edit the headline and introduction that visitors see.">
   <TextField label="Hero title" value={draft.homePage.title} onChange={title=>update('homePage',{title})}/>
   <TextField label="Professional subtitle" value={draft.homePage.subtitle} onChange={subtitle=>update('homePage',{subtitle})}/>
   <TextField label="Introduction" multiline value={draft.homePage.description} onChange={description=>update('homePage',{description})}/>
  </SettingsCard>
  <SettingsCard id="contact" title="Contact page" description="These details are visible to visitors. They are separate from your private admin login email.">
   <TextField label="Contact title" value={draft.contactPage.title} onChange={title=>update('contactPage',{title})}/>
   <TextField label="Contact subtitle" value={draft.contactPage.subtitle} onChange={subtitle=>update('contactPage',{subtitle})}/>
   <TextField label="Contact description" multiline value={draft.contactPage.description} onChange={description=>update('contactPage',{description})}/>
   <div className="grid gap-4 sm:grid-cols-2"><TextField type="email" label="Public email" value={draft.contactPage.email} onChange={email=>update('contactPage',{email})}/><TextField type="tel" label="Public phone" value={draft.contactPage.phone} onChange={phone=>update('contactPage',{phone})}/></div>
  </SettingsCard>
  <SettingsCard id="social" title="Social links" description="Use full HTTP or HTTPS links. Leave an optional field blank if not configured.">
   {(['github','linkedin','twitter'] as const).map(key=><TextField key={key} type="url" label={key==='github'?'GitHub':key==='linkedin'?'LinkedIn':'Twitter / X'} value={draft.socialLinks[key]} onChange={value=>update('socialLinks',{[key]:value})}/>)}
  </SettingsCard>
  <SettingsCard id="visibility" title="Visibility" description="Change what the public portfolio shows without deleting its data.">
   <div className="grid gap-2 sm:grid-cols-2">
    {([{key:'showSkills',label:'Skills'},{key:'showProjects',label:'Projects'},{key:'showExperiences',label:'Experience'},{key:'showLearning',label:'Learning link'},{key:'showAdmin',label:'Admin link',hint:'Only shown to signed-in admins'}] as const).map(item=><Toggle key={item.key} label={item.label} hint={'hint' in item?item.hint:undefined} checked={draft.visibility[item.key]} onChange={checked=>update('visibility',{[item.key]:checked})}/>)}
    <Toggle label="ChatBot demo" hint="Simulated assistant" checked={draft.homePage.showChatBot} onChange={showChatBot=>update('homePage',{showChatBot})}/>
   </div>
  </SettingsCard>
 </fieldset>;
}
