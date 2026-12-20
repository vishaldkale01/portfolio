import {useCallback,useEffect,useRef,useState} from 'react';
import {api} from '../utils/api';
import type {RevisionDetail,RevisionPage} from '../types/adminRevisions';
import type {PublicationStatus} from '../types/publicSnapshot';

export function useAdminRevisions(published:number|undefined){
 const [page,setPage]=useState<RevisionPage|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState<string|null>(null);
 const [target,setTarget]=useState<number|null>(null),[detail,setDetail]=useState<RevisionDetail|null>(null),[detailError,setDetailError]=useState<string|null>(null),[detailLoading,setDetailLoading]=useState(false);
 const [busy,setBusy]=useState(false),[notice,setNotice]=useState<string|null>(null);
 const listGeneration=useRef(0),detailGeneration=useRef(0),alive=useRef(false),lock=useRef(false);
 const load=useCallback(async(before?:number)=>{
  const generation=++listGeneration.current;setLoading(true);setError(null);
  const result=await api.getLive<RevisionPage>('/publication/revisions'+(before===undefined?'':'?before='+before));
  if(!alive.current||generation!==listGeneration.current)return;
  if('error' in result)setError(result.error);
  else setPage(prior=>({...result.data,items:before===undefined?result.data.items:[...(prior?.items??[]),...result.data.items]}));
  setLoading(false);
 },[]);
 useEffect(()=>{alive.current=true;const invalidate=()=>{listGeneration.current++;detailGeneration.current++;};return()=>{alive.current=false;invalidate();};},[]);
 useEffect(()=>{void load();},[load,published]);
 const open=useCallback(async(revision:number)=>{
  setTarget(revision);setDetail(null);setDetailError(null);setDetailLoading(true);
  const generation=++detailGeneration.current;
  const result=await api.getLive<RevisionDetail>('/publication/revisions/'+revision);
  if(!alive.current||generation!==detailGeneration.current)return;
  if('error' in result)setDetailError(result.error);else setDetail(result.data);
  setDetailLoading(false);
 },[]);
 const close=()=>{if(lock.current)return;detailGeneration.current++;setTarget(null);setDetail(null);setDetailError(null);};
 const restore=async()=>{
  if(!detail||lock.current)return false;
  lock.current=true;setBusy(true);setDetailError(null);setNotice(null);
  try{
   const r=await api.post<PublicationStatus&{restoredFrom:number}>('/publication/revisions/'+detail.revision+'/restore',{expectedRevision:detail.current_revision});
   if(!alive.current)return false;
   if('error' in r){setDetailError(r.error);return false;}
   detailGeneration.current++;setTarget(null);setDetail(null);
   setNotice('Revision '+detail.revision+' restored and saved. New revision '+r.data.revision+' will publish automatically.');
   void load();return true;
  }finally{lock.current=false;if(alive.current)setBusy(false);}
 };
 return {page,loading,error,load,target,detail,detailError,detailLoading,open,close,busy,notice,restore,dismiss:()=>setNotice(null)};
}
