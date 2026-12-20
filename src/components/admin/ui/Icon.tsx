import type {AdminIconName} from '../../../types/admin';
const paths:Record<AdminIconName,React.ReactNode>={
  overview:<><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
  skills:<><path d="M9 18h6M10 22h4M8 14a7 7 0 1 1 8 0c-1 1-1 2-1 3H9c0-1 0-2-1-3z"/></>,
  projects:<><rect x="3" y="6" width="18" height="15" rx="2"/><path d="M3 10h18M9 6V3h6v3"/></>,
  tag:<><path d="M20 13l-7 7L3 10V3h7z"/><circle cx="7.5" cy="7.5" r="1"/></>,
  experience:<><rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 13h18M10 13v2h4v-2"/></>,
  inbox:<path d="M4 4h16l2 12v4H2v-4zM2 16h6l2 2h4l2-2h6"/>,
  learning:<path d="M3 5h6c2 0 3 1 3 3v13c0-2-2-3-4-3H3zM21 5h-6c-2 0-3 1-3 3v13c0-2 2-3 4-3h5z"/>,
  settings:<><circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/></>,
  search:<><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
  plus:<path d="M12 5v14M5 12h14"/>,chevron:<path d="m9 18 6-6-6-6"/>,
  sun:<><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/></>,
  moon:<path d="M20 15a8.5 8.5 0 0 1-11-11A9 9 0 1 0 20 15Z"/>,
  external:<path d="M13 5h6v6m0-6-9 9M10 5H5v14h14v-5"/>,
  logout:<path d="M10 3H4v18h6m4-4 5-5-5-5m-5 5h10"/>,
  collapse:<><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15 9l-3 3 3 3"/></>,
  menu:<path d="M4 6h16M4 12h16M4 18h16"/>,close:<path d="m6 6 12 12M18 6 6 18"/>,
  publish:<path d="M12 16V4m-5 5 5-5 5 5M4 15v5h16v-5"/>,
  clock:<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  check:<path d="m5 12 4 4L19 6"/>,
};
export function Icon({name,className='h-5 w-5'}:{name:AdminIconName;className?:string}){
  return <svg aria-hidden="true" className={`${className} shrink-0`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}
