import type {RevisionDetail,RevisionRecord} from '../types/adminRevisions';
import type {PublicationStatus} from '../types/publicSnapshot';
export const collectionLabel={projects:'Projects',projecttypes:'Project types',experiences:'Experience',skills:'Skills',settings:'Settings'};
export const actionLabel={remove:'Remove current record',restore:'Restore deleted record',update:'Restore previous values',unchanged:'No change'};
export function revisionCounts(records:RevisionRecord[]){
 return records.reduce((acc,r)=>({...acc,[r.status]:acc[r.status]+1}),{remove:0,restore:0,update:0,unchanged:0});
}
export function canRestore(detail:RevisionDetail,status:PublicationStatus|null){
 return !!status&&detail.revision<detail.current_revision&&detail.current_revision===status.revision&&status.revision===status.published_revision&&detail.records.some(r=>r.status!=='unchanged');
}
export function revisionTime(value:string|null|undefined){
 return value&&Number.isFinite(Date.parse(value))?new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short'}).format(new Date(value)):'Not yet published';
}
