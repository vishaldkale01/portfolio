import type {PropsWithChildren} from 'react';
export function SettingsCard({id,title,description,children}:PropsWithChildren<{id?:string;title:string;description?:string}>){
 return <section id={id} className="min-w-0 scroll-mt-40 rounded-xl border border-line bg-surface"><header className="border-b border-line p-4 sm:px-5"><h2 className="text-base font-semibold">{title}</h2>{description&&<p className="mt-1 text-sm text-ink-muted">{description}</p>}</header><div className="space-y-4 p-4 sm:p-5">{children}</div></section>;
}
