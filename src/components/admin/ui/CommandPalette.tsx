import {useEffect,useId,useRef,useState} from 'react';
import type {AdminCommand} from '../../../types/admin';
import {matchCommands} from '../../../utils/adminNavigation';
import {Icon} from './Icon';

export function CommandPalette({open,onClose,commands}:{open:boolean;onClose:()=>void;commands:AdminCommand[]}){
  const ref=useRef<HTMLDialogElement>(null);
  const input=useRef<HTMLInputElement>(null);
  const id=useId();
  const [query,setQuery]=useState('');
  const [selected,setSelected]=useState(0);
  const results=matchCommands(commands,query);
  const index=Math.min(selected,Math.max(0,results.length-1));
  useEffect(()=>{
    const dialog=ref.current;
    if(!open||!dialog)return;
    const previous=document.activeElement;
    setQuery('');setSelected(0);dialog.showModal();input.current?.focus();
    return()=>{if(dialog.open)dialog.close();if(previous instanceof HTMLElement&&previous.isConnected)previous.focus();};
  },[open]);
  const run=(command:AdminCommand)=>{onClose();command.run();};
  return <dialog ref={ref} aria-labelledby={id} className="m-auto w-[calc(100%_-_2rem)] max-w-xl rounded-xl border border-line-strong bg-surface p-0 text-ink backdrop:bg-black/65" onCancel={event=>{event.preventDefault();onClose();}}>
    <div className="flex items-center justify-between px-4 pt-4"><h2 id={id} className="text-sm font-semibold">Command palette</h2><button type="button" onClick={onClose} aria-label="Close command palette" className="grid h-11 w-11 place-items-center"><Icon name="close"/></button></div>
    <div className="flex items-center gap-2 px-4 pb-4">
      <Icon name="search" className="h-5 w-5 text-ink-muted"/>
      <input ref={input} aria-label="Search admin commands" role="combobox" aria-expanded="true" aria-controls={`${id}-list`} aria-activedescendant={results[index]?`${id}-option-${index}`:undefined} value={query} placeholder="Search sections and actions…" onChange={e=>{setQuery(e.target.value);setSelected(0);}} onKeyDown={e=>{
        if(e.key==='ArrowDown'){e.preventDefault();setSelected(value=>Math.max(0,Math.min(value+1,results.length-1)));}
        if(e.key==='ArrowUp'){e.preventDefault();setSelected(value=>Math.max(0,value-1));}
        if(e.key==='Enter'&&results[index]){e.preventDefault();run(results[index]);}
      }} className="min-w-0 flex-1 bg-canvas"/>
    </div>
    <div id={`${id}-list`} role="listbox" aria-label="Matching commands" className="max-h-[50dvh] overflow-y-auto border-t border-line p-2">
      {results.length===0&&<p role="status" className="px-3 py-6 text-center text-sm text-ink-muted">No matching commands.</p>}
      {results.map((command,i)=><div key={command.id} id={`${id}-option-${i}`} role="option" aria-selected={index===i} onMouseDown={e=>e.preventDefault()} onClick={()=>run(command)} className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm ${index===i?'bg-action/10 text-action-text':'text-ink-muted'}`}><Icon name={command.icon}/><span className="flex-1">{command.label}</span>{command.description&&<span className="text-xs">{command.description}</span>}</div>)}
    </div>
    <p className="border-t border-line px-4 py-3 font-mono text-xs text-ink-muted">↑ ↓ Navigate · Enter Select · Esc Close</p>
  </dialog>;
}
