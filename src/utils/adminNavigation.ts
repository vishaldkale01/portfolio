import type { AdminDestination, AdminSection, AdminCommand } from '../types/admin';

const destinations: AdminDestination[] = [
  {id:'overview',label:'Overview',icon:'overview',group:''},
  {id:'skills',label:'Skills',icon:'skills',group:'Content'},
  {id:'projects',label:'Projects',icon:'projects',group:'Content'},
  {id:'project-types',label:'Project types',icon:'tag',group:'Content'},
  {id:'experiences',label:'Experience',icon:'experience',group:'Content'},
  {id:'contacts',label:'Inbox',icon:'inbox',group:'Communication'},
  {id:'learning',label:'Learning',icon:'learning',group:'Learning'},
  {id:'settings',label:'Settings',icon:'settings',group:'System'},
  {id:'revisions',label:'Publishing',icon:'clock',group:'System'},
];
export function adminDestinations(showSettings=true,showLearning=true) {
  return destinations.filter(item=>(item.id!=='settings'||showSettings)&&(item.id!=='learning'||showLearning));
}
export function adminSection(tab:string|null,available:AdminDestination[]):AdminSection {
  return available.find(item=>item.id===tab)?.id??'overview';
}
export function adminPath(section:AdminSection) {
  return section==='learning'?'/admin/learning':section==='overview'?'/admin/dashboard':`/admin/dashboard?tab=${section}`;
}
export function matchCommands(commands:AdminCommand[],query:string) {
  const words=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return commands.filter(command=>words.every(word=>`${command.label} ${command.description??''}`.toLowerCase().includes(word)));
}
