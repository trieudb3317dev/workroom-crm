'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Activity, Bell, BriefcaseBusiness, Building2, CalendarDays, CheckSquare, FileText, FolderKanban, LayoutDashboard, LogOut, Menu, MessageSquare, Moon, Sparkles, Sun, Target, Users, Workflow, X } from 'lucide-react';
import { apiRequest, clearAccessToken } from '@/lib/api';
const links=[
  {label:'Overview',href:'/',icon:LayoutDashboard},{label:'Organizations',href:'/workspace/organizations',icon:Building2},{label:'Inbox',href:'/workspace/notifications',icon:Bell},{label:'Tasks',href:'/workspace/tasks',icon:CheckSquare},{label:'Calendar',href:'/workspace/calendar',icon:CalendarDays},
  {label:'Contacts',href:'/workspace/contacts',icon:Users},{label:'Companies',href:'/workspace/companies',icon:Building2},{label:'Leads',href:'/workspace/leads',icon:Target},{label:'Deals',href:'/workspace/deals',icon:BriefcaseBusiness},{label:'Projects',href:'/workspace/projects',icon:FolderKanban},{label:'Teams',href:'/workspace/teams',icon:Users},
  {label:'Messages',href:'/workspace/messages',icon:MessageSquare},{label:'Documents',href:'/workspace/documents',icon:FileText},{label:'Support',href:'/workspace/support-tickets',icon:MessageSquare},{label:'Automations',href:'/workspace/automations',icon:Workflow},{label:'Audit logs',href:'/workspace/audit-logs',icon:Activity},{label:'AI Assistant',href:'/workspace/ai',icon:Sparkles}
];
export function WorkspaceLayout({children}:{children:React.ReactNode}){
  const pathname=usePathname();const router=useRouter();const [open,setOpen]=useState(false);const [theme,setTheme]=useState<'light'|'dark'>('light');const [themeReady,setThemeReady]=useState(false);
  useEffect(()=>{const saved=localStorage.getItem('workroom-theme');if(saved==='dark'||saved==='light')setTheme(saved);setThemeReady(true);},[]);
  useEffect(()=>{document.documentElement.dataset.theme=theme;if(themeReady)localStorage.setItem('workroom-theme',theme);},[theme,themeReady]);
  async function logout(){try{await apiRequest('/auth/logout',{method:'POST'},false);}catch{}clearAccessToken();router.push('/login');}
  return <div className="workspace-frame">{open&&<button className="workspace-overlay" aria-label="Close navigation" onClick={()=>setOpen(false)}/>}<aside className={`workspace-rail ${open?'open':''}`}><div className="workspace-rail-brand"><span>W</span><strong>workroom</strong><button onClick={()=>setOpen(false)} aria-label="Close navigation"><X size={17}/></button></div><div className="workspace-rail-scroll">{links.map(({label,href,icon:Icon})=><Link key={href} href={href} className={`workspace-rail-link ${pathname===href?'active':''}`} onClick={()=>setOpen(false)}><Icon size={16}/><span>{label}</span></Link>)}</div><div className="workspace-rail-bottom"><button onClick={()=>setTheme(theme==='light'?'dark':'light')}>{theme==='light'?<Moon size={16}/>:<Sun size={16}/>}<span>{theme==='light'?'Dark theme':'Light theme'}</span></button><button onClick={logout}><LogOut size={16}/><span>Sign out</span></button></div></aside><div className="workspace-frame-main"><header className="workspace-frame-top"><button onClick={()=>setOpen(true)} aria-label="Open navigation"><Menu size={19}/></button><div><span>WORKROOM</span><b>{links.find(x=>x.href===pathname)?.label??'Workspace'}</b></div><Link href="/" className="workspace-frame-home">Overview</Link></header>{children}</div></div>;
}
