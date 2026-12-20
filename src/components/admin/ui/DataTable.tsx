import type {ReactNode} from 'react';

/** Shared responsive table: explicit table semantics survive the mobile grid layout. */
export function DataTable({label,headers,children}:{label:string;headers:string[];children:ReactNode}){
  return <div role="table" aria-label={label}>
    <div role="rowgroup" className="hidden sm:block"><div role="row" className="grid grid-cols-[2rem_minmax(0,1fr)_minmax(100px,1fr)_220px] items-center gap-3 border-b border-line px-4 py-2 text-xs font-semibold text-ink-muted">{headers.map((header,i)=><span key={i} role="columnheader" >{i===0?<span className="sr-only">{header}</span>:header}</span>)}</div></div>
    <div role="rowgroup" className="divide-y divide-line">{children}</div>
  </div>;
}
