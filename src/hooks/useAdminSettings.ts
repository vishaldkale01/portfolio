import {useCallback,useEffect,useRef,useState} from 'react';
import {api} from '../utils/api';
import type {PortfolioSettings} from '../types/adminSettings';
import {normalizeSettings,settingsPatch,validateSettings} from '../utils/adminSettings';

export function useAdminSettings(){
 const [base,setBase]=useState<PortfolioSettings|null>(null),[draft,setDraft]=useState<PortfolioSettings|null>(null);
 const [loading,setLoading]=useState(true),[saving,setSaving]=useState(false),[error,setError]=useState<string|null>(null),[notice,setNotice]=useState<string|null>(null);
 const alive=useRef(false),lock=useRef(false);
 const load=useCallback(async()=>{
  setLoading(true);setError(null);
  const r=await api.getLive<PortfolioSettings>('/settings');
  if(!alive.current)return;
  if('error' in r)setError(r.error);else{const data=normalizeSettings(r.data);setBase(data);setDraft(data);}
  setLoading(false);
 },[]);
 useEffect(()=>{alive.current=true;void load();return()=>{alive.current=false;};},[load]);
 const patch=base&&draft?settingsPatch(base,draft):{};
 const dirty=!!Object.keys(patch).length;
 const save=async()=>{
  if(!draft||!base||!dirty||lock.current)return;
  const invalid=validateSettings(draft,patch);if(invalid){setError(invalid);return;}
  lock.current=true;setSaving(true);setError(null);setNotice(null);
  try{
   const result=await api.put<PortfolioSettings>('/settings',patch);
   if(!alive.current)return;
   if('error' in result)setError(result.error);
   else {const data=normalizeSettings(result.data);setBase(data);setDraft(data);setNotice('Settings saved. Public snapshot will publish automatically.');window.dispatchEvent(new CustomEvent('settings:updated',{detail:data}));}
  }finally{lock.current=false;if(alive.current)setSaving(false);}
 };
 return {base,draft,setDraft,loading,saving,error,notice,dirty,load,save,discard:()=>{setDraft(base);setError(null);setNotice(null);}};
}
