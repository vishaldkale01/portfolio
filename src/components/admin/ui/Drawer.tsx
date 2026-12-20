import {useEffect,useId,useRef,type PropsWithChildren} from 'react';
import {Icon} from './Icon';

export function Drawer({open,onClose,title,children,fixedFooter=false}:{open:boolean;onClose:()=>void;title:string;fixedFooter?:boolean}&PropsWithChildren){
  const ref=useRef<HTMLDialogElement>(null);
  const id=useId();
  useEffect(()=>{
    const dialog=ref.current;
    if(!open||!dialog)return;
    const trigger=document.activeElement;
    dialog.showModal();
    return ()=>{if(dialog.open)dialog.close();if(trigger instanceof HTMLElement&&trigger.isConnected)trigger.focus();};
  },[open]);
  return <dialog ref={ref} aria-labelledby={id} onCancel={e=>{e.preventDefault();onClose();}} className={`fixed inset-x-0 bottom-0 top-auto m-0 max-h-[90dvh] w-full max-w-full rounded-t-2xl border border-line-strong bg-surface p-4 text-ink backdrop:bg-black/60 sm:inset-y-0 sm:left-auto sm:right-0 sm:max-h-none sm:w-[460px] sm:rounded-none ${fixedFooter?'h-[90dvh] overflow-hidden open:flex open:flex-col sm:h-dvh':'overflow-y-auto'}`}>
    <div className="mb-4 flex shrink-0 items-center justify-between gap-3">
      <h2 id={id} className="text-xl font-semibold">{title}</h2>
      <button type="button" aria-label="Close drawer" autoFocus onClick={onClose} className="grid h-11 w-11 place-items-center rounded-lg border border-line"><Icon name="close"/></button>
    </div>
    {children}
  </dialog>;
}
