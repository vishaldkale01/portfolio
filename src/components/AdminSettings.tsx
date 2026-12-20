import {useCallback,useEffect,useRef,useState,type FormEvent} from 'react';
import {api} from '../utils/api';
import {useAdmin} from '../context/AdminContext';
import type {AdminAccountSettings} from '../types/adminSettings';
import {Button} from './Button';
import {Field} from './ui/Field';
import {State} from './ui/State';
import {Toast} from './ui/Toast';
import {SettingsCard} from './admin/settings/SettingsCard';
import {ConfirmDialog} from './admin/ui/ConfirmDialog';

type Action='email'|'password'|'preference';
export function AdminSettings({onDirtyChange}:{onDirtyChange?:(value:boolean)=>void}){
 const {logout}=useAdmin();
 const [account,setAccount]=useState<AdminAccountSettings|null>(null),[loading,setLoading]=useState(true),[loadError,setLoadError]=useState<string|null>(null);
 const [email,setEmail]=useState(''),[emailPassword,setEmailPassword]=useState(''),[currentPassword,setCurrentPassword]=useState(''),[newPassword,setNewPassword]=useState(''),[confirmPassword,setConfirmPassword]=useState('');
 const [preference,setPreference]=useState<AdminAccountSettings['loginType']>('password'),[action,setAction]=useState<Action|null>(null),[busy,setBusy]=useState(false);
 const [notice,setNotice]=useState<{text:string;error?:boolean}|null>(null);
 const alive=useRef(false),lock=useRef(false);
 const load=useCallback(async()=>{
  setLoading(true);setLoadError(null);
  const r=await api.getLive<AdminAccountSettings>('/admin/settings');
  if(!alive.current)return;
  if('error' in r)setLoadError(r.error);else{setAccount(r.data);setEmail(r.data.email);setPreference(r.data.loginType);}
  setLoading(false);
 },[]);
 useEffect(()=>{alive.current=true;void load();return()=>{alive.current=false;};},[load]);
 const dirty=!!(account&&(email!==account.email||emailPassword||currentPassword||newPassword||confirmPassword||preference!==account.loginType));
 useEffect(()=>{onDirtyChange?.(dirty||busy);return()=>onDirtyChange?.(false);},[dirty,busy,onDirtyChange]);
 const prepare=(e:FormEvent,kind:Action)=>{
  e.preventDefault();setNotice(null);
  if(kind==='password'&&(newPassword.length<16||newPassword!==confirmPassword)){setNotice({text:newPassword.length<16?'Use at least 16 characters.':'New passwords do not match.',error:true});return;}
  setAction(kind);
 };
 const submit=async()=>{
  if(!action||lock.current)return;
  lock.current=true;setBusy(true);setNotice(null);
  try{
   const r=action==='email'?await api.put('/admin/update-email',{email,password:emailPassword}):action==='password'?await api.put('/admin/update-password',{currentPassword,newPassword}):await api.put('/admin/update-login-type',{loginType:preference});
   if(!alive.current)return;
   setAction(null);
   if('error' in r){setNotice({text:r.error,error:true});return;}
   if(action==='password'){setCurrentPassword('');setNewPassword('');setConfirmPassword('');logout();return;}
   setNotice({text:action==='email'?'Login email updated.':'Login preference saved.'});
   if(action==='email'){setEmailPassword('');setAccount(prev=>prev?{...prev,email:email.trim().toLowerCase()}:prev);setEmail(email.trim().toLowerCase());}
   else setAccount(prev=>prev?{...prev,loginType:preference}:prev);
  }finally{lock.current=false;if(alive.current)setBusy(false);}
 };
 if(loading)return <State kind="loading" title="Loading account settings"/>;
 if(loadError||!account)return <State kind="error" title="Account settings unavailable" description={loadError??'No account data returned'} onRetry={()=>void load()}/>;
 return <div className="space-y-4">
  <SettingsCard id="account" title="Account security" description="Private credentials are never included in the public snapshot.">
   <div className="grid gap-2 sm:grid-cols-2"><div><p className="text-xs text-ink-muted">Username</p><p className="break-words text-sm font-semibold">{account.username}</p></div><div><p className="text-xs text-ink-muted">Login email</p><p className="break-all text-sm font-semibold">{account.email}</p></div></div>
   {notice&&<Toast message={notice.text} tone={notice.error?'danger':'success'} onDismiss={()=>setNotice(null)}/>}
   <form onSubmit={e=>prepare(e,'email')} className="space-y-3 border-t border-line pt-4">
    <h3 className="font-semibold">Change login email</h3>
    <fieldset disabled={busy} className="space-y-3">
     <Field label="New login email" required>{attrs=><input {...attrs} type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required/>}</Field>
     <Field label="Current password for email change" required>{attrs=><input {...attrs} type="password" autoComplete="current-password" value={emailPassword} onChange={e=>setEmailPassword(e.target.value)} required/>}</Field>
     <Button type="submit" variant="secondary" disabled={email===account.email||!emailPassword}>Update email</Button>
    </fieldset>
   </form>
   <form onSubmit={e=>prepare(e,'password')} className="space-y-3 border-t border-line pt-4">
    <h3 className="font-semibold">Change password</h3><p className="text-sm text-ink-muted">Use at least 16 characters. Saving signs you out of all active sessions.</p>
    <fieldset disabled={busy} className="space-y-3">
     <Field label="Current password" required>{attrs=><input {...attrs} type="password" autoComplete="current-password" value={currentPassword} onChange={e=>setCurrentPassword(e.target.value)} required/>}</Field>
     <Field label="New password" required>{attrs=><input {...attrs} type="password" autoComplete="new-password" minLength={16} maxLength={512} value={newPassword} onChange={e=>setNewPassword(e.target.value)} required/>}</Field>
     <Field label="Confirm new password" required>{attrs=><input {...attrs} type="password" autoComplete="new-password" minLength={16} maxLength={512} value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} required/>}</Field>
     <Button type="submit" variant="secondary" disabled={!currentPassword||!newPassword||!confirmPassword}>Update password</Button>
    </fieldset>
   </form>
   <form onSubmit={e=>prepare(e,'preference')} className="space-y-3 border-t border-line pt-4">
    <fieldset disabled={busy} className="space-y-3"><legend className="mb-2 font-semibold">Login preference</legend>
     <div className="grid gap-2 sm:grid-cols-2">{(['password','otp'] as const).map(value=><label key={value} className="flex min-h-14 items-start gap-3 rounded-lg border border-line p-3"><input type="radio" name="login-preference" value={value} checked={preference===value} onChange={()=>setPreference(value)} className="mt-1 h-5 w-5 shrink-0 accent-action"/><span><span className="block text-sm font-semibold">{value==='password'?'Password':'Email OTP'}</span><span className="block text-xs text-ink-muted">{value==='password'?'Sign in with your password.':'Requires configured email delivery.'}</span></span></label>)}</div>
     <Button type="submit" variant="secondary" disabled={preference===account.loginType}>Save login preference</Button>
    </fieldset>
   </form>
  </SettingsCard>
  <ConfirmDialog open={!!action} title={action==='password'?'Change password?':action==='email'?'Change login email?':'Change login preference?'} description={action==='password'?'This revokes existing sessions and signs you out.':action==='email'?'Your new address will be used for admin login and OTPs.':'Choose how you prefer to sign in. Email OTP requires a working email provider.'} confirmLabel="Confirm change" busy={busy} onCancel={()=>setAction(null)} onConfirm={()=>void submit()}/>
 </div>;
}
