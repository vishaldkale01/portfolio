import {useCallback,useEffect,useRef,useState} from 'react';
import type {ApiResponse,Contact} from '../types';
import type {InboxStatePatch,InboxUndo} from '../types/adminInbox';
import {api} from '../utils/api';

export function useContacts(){
 const [contacts,setContacts]=useState<Contact[]>([]),[loading,setLoading]=useState(true),[submitLoading,setSubmitLoading]=useState(false),[error,setError]=useState<string|null>(null);
 const generation=useRef(0),lock=useRef(false);
 const fetchContacts=useCallback(async()=>{
  const request=++generation.current;
  setLoading(true);setError(null);
  const result=await api.getLive<Contact[]>('/contact');
  if(request!==generation.current)return;
  if('error' in result)setError(result.error);else setContacts(result.data);
  setLoading(false);
 },[]);
 useEffect(()=>{void fetchContacts();const invalidate=()=>{generation.current++;};return invalidate;},[fetchContacts]);
 async function write<T>(operation:()=>Promise<ApiResponse<T>>):Promise<ApiResponse<T>>{
  if(lock.current)return {error:'Another message is updating',status:409};
  lock.current=true;setSubmitLoading(true);
  try{const result=await operation();if('data' in result)await fetchContacts();return result;}
  finally{lock.current=false;setSubmitLoading(false);}
 }
 const path=(id:string)=>'/contact/'+encodeURIComponent(id);
 return {contacts,loading,submitLoading,error,fetchContacts,
  replyToContact:(id:string,reply:string)=>write(()=>api.post(path(id)+'/reply',{reply})),
  updateContact:(id:string,patch:InboxStatePatch)=>write(()=>api.put(path(id)+'/state',patch)),
  deleteContact:(id:string)=>write(()=>api.delete<InboxUndo>(path(id))),
  restoreContact:(token:string)=>write(()=>api.post('/contact/restore',{token})),
 };
}
