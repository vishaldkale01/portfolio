import type {PortfolioSettings,SettingsPatch} from '../types/adminSettings';

const defaults:PortfolioSettings={
 homePage:{title:'',subtitle:'',description:'',showChatBot:true},
 contactPage:{title:'',subtitle:'',description:'',email:'',phone:''},
 visibility:{showSkills:true,showProjects:true,showExperiences:true,showLearning:true,showAdmin:true},
 socialLinks:{github:'',linkedin:'',twitter:''},
};
export function normalizeSettings(value:Partial<PortfolioSettings>):PortfolioSettings{
 return {...value,homePage:{...defaults.homePage,...value.homePage},contactPage:{...defaults.contactPage,...value.contactPage},visibility:{...defaults.visibility,...value.visibility},socialLinks:{...defaults.socialLinks,...value.socialLinks}};
}
export function settingsPatch(base:PortfolioSettings,draft:PortfolioSettings):SettingsPatch{
 const patch:SettingsPatch={};
 for(const key of ['homePage','contactPage','visibility','socialLinks'] as const){
  const changes=Object.fromEntries(Object.entries(draft[key]).filter(([field,value])=>value!==Object.entries(base[key]).find(([k])=>k===field)?.[1]));
  if(Object.keys(changes).length)Object.assign(patch,{[key]:changes});
 }
 return patch;
}
export function isWebUrl(value:string){
 if(!value.trim())return true;
 try{const url=new URL(value);return ['https:','http:'].includes(url.protocol)&&!!url.hostname&&!url.username&&!url.password;}catch{return false;}
}
export function validateSettings(draft:PortfolioSettings,patch:SettingsPatch):string|null{
 if(patch.contactPage?.email!==undefined&&draft.contactPage.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.contactPage.email))return 'Enter a valid public contact email.';
 for(const [field,value] of Object.entries(patch.socialLinks??{}))if(typeof value==='string'&&!isWebUrl(value))return 'Enter a valid HTTP or HTTPS URL for '+field+'.';
 return null;
}
