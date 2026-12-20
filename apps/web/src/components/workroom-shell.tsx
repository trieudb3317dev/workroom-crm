'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import {
  Activity, Bell, BriefcaseBusiness, Building2, CalendarDays, Check, CheckSquare,
  ChevronDown, CircleHelp, Command, FileText, FolderKanban, LayoutDashboard,
  LogOut, Menu, MessageSquare, Moon, Plus, Search, Sparkles, Sun,
  Target, Users, X, Inbox, Workflow
} from 'lucide-react';
import { apiRequest, clearAccessToken } from '@/lib/api';

type RecordItem = { id: string; title: string; description?: string | null; status: string; dueAt?: string | null; createdAt?: string; attributes?: Record<string, unknown> };
type Dataset = { contacts: RecordItem[]; companies: RecordItem[]; leads: RecordItem[]; deals: RecordItem[]; projects: RecordItem[]; tasks: RecordItem[]; notifications: RecordItem[]; activity: RecordItem[] };
const empty: Dataset = { contacts: [], companies: [], leads: [], deals: [], projects: [], tasks: [], notifications: [], activity: [] };
const sections = [
  { label: 'WORKSPACE', items: [{ label: 'Overview', href: '/', icon: LayoutDashboard }, { label: 'My Inbox', href: '/workspace/notifications', icon: Inbox }, { label: 'My Tasks', href: '/workspace/tasks', icon: CheckSquare }, { label: 'Calendar', href: '/workspace/calendar', icon: CalendarDays }] },
  { label: 'CUSTOMER RELATIONSHIPS', items: [{ label: 'Contacts', href: '/workspace/contacts', icon: Users }, { label: 'Companies', href: '/workspace/companies', icon: Building2 }, { label: 'Leads', href: '/workspace/leads', icon: Target }, { label: 'Deals', href: '/workspace/deals', icon: BriefcaseBusiness }, { label: 'Customer Support', href: '/workspace/support-tickets', icon: MessageSquare }] },
  { label: 'DELIVERY', items: [{ label: 'Projects', href: '/workspace/projects', icon: FolderKanban }, { label: 'Milestones', href: '/workspace/milestones', icon: Check }, { label: 'Teams', href: '/workspace/teams', icon: Users }] },
  { label: 'COLLABORATION', items: [{ label: 'Messages', href: '/workspace/messages', icon: MessageSquare }, { label: 'Documents', href: '/workspace/documents', icon: FileText }] },
  { label: 'INTELLIGENCE', items: [{ label: 'Automations', href: '/workspace/automations', icon: Workflow }, { label: 'Analytics & audit', href: '/workspace/audit-logs', icon: Activity }, { label: 'AI Assistant', href: '/workspace/ai', icon: Sparkles }] },
];
const createOptions = [
  { resource: 'contacts', label: 'Contact', description: 'Add a customer or person', icon: Users },
  { resource: 'leads', label: 'Lead', description: 'Track a new prospect', icon: Target },
  { resource: 'deals', label: 'Deal', description: 'Create a sales opportunity', icon: BriefcaseBusiness },
  { resource: 'projects', label: 'Project', description: 'Start a client delivery project', icon: FolderKanban },
  { resource: 'tasks', label: 'Task', description: 'Assign an action to your team', icon: CheckSquare },
  { resource: 'messages', label: 'Message', description: 'Start a team conversation', icon: MessageSquare },
];
const money = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

export function WorkroomShell() {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [themeReady, setThemeReady] = useState(false);
  const [dataset, setDataset] = useState<Dataset>(empty);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [showCreate, setShowCreate] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem('workroom-theme');
    if (saved === 'dark' || saved === 'light') setTheme(saved);
    setThemeReady(true);
  }, []);
  useEffect(() => { document.documentElement.dataset.theme = theme; if (themeReady) window.localStorage.setItem('workroom-theme', theme); }, [theme, themeReady]);
  useEffect(() => {
    let alive = true;
    async function load() {
      setLoading(true); setError('');
      const resources = ['contacts', 'companies', 'leads', 'deals', 'projects', 'tasks', 'notifications', 'activity-events'] as const;
      const results = await Promise.allSettled(resources.map((r) => apiRequest<RecordItem[]>(`/work/${r}?limit=100`)));
      if (!alive) return;
      const next = { ...empty };
      results.forEach((result, i) => {
        if (result.status === 'fulfilled') {
          const key = resources[i] === 'activity-events' ? 'activity' : resources[i];
          (next as unknown as Record<string, RecordItem[]>)[key] = result.value;
        }
      });
      if (results.every((r) => r.status === 'rejected')) setError('Unable to load workspace data. Sign in or check your API connection.');
      setDataset(next); setLoading(false);
    }
    void load(); return () => { alive = false; };
  }, [pathname]);

  const activeLabel = useMemo(() => sections.flatMap(s => s.items).find(i => i.href === pathname)?.label ?? (pathname === '/' ? 'Overview' : pathname.split('/').pop()?.replaceAll('-', ' ') ?? 'Workspace'), [pathname]);
  const metrics = [
    { label: 'Companies', value: dataset.companies.length, note: `${dataset.contacts.length} contacts`, icon: Building2, tone: 'blue' },
    { label: 'Open opportunities', value: dataset.deals.filter(x => !['won', 'lost', 'closed'].includes(x.status.toLowerCase())).length, note: `${dataset.leads.length} leads`, icon: BriefcaseBusiness, tone: 'violet' },
    { label: 'Active projects', value: dataset.projects.filter(x => !['done', 'completed', 'archived'].includes(x.status.toLowerCase())).length, note: `${dataset.projects.length} total projects`, icon: FolderKanban, tone: 'green' },
    { label: 'Open tasks', value: dataset.tasks.filter(x => !['done', 'completed', 'closed'].includes(x.status.toLowerCase())).length, note: `${dataset.tasks.filter(x => ['done', 'completed'].includes(x.status.toLowerCase())).length} completed`, icon: CheckSquare, tone: 'orange' },
  ];
  const pipeline = ['new', 'qualified', 'proposal', 'negotiation', 'won'].map(stage => ({ stage, count: [...dataset.leads, ...dataset.deals].filter(x => x.status.toLowerCase() === stage).length }));
  const activities = [...dataset.activity, ...dataset.notifications].sort((a,b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? '')).slice(0, 5);
  const tasks = [...dataset.tasks].sort((a,b) => (a.dueAt ?? '9999').localeCompare(b.dueAt ?? '')).slice(0, 5);
  const totalPipeline = dataset.deals.filter(x => !['won','lost'].includes(x.status.toLowerCase())).reduce((sum, x) => sum + Number(x.attributes?.value ?? x.attributes?.amount ?? 0), 0);

  async function signOut() { try { await apiRequest('/auth/logout', { method: 'POST' }, false); } catch {} clearAccessToken(); router.push('/login'); }
  function createResource(resource: string) { setShowCreate(false); router.push(`/workspace/${resource}`); }

  return <div className="app-shell" data-theme={theme}>
    {sidebarOpen && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} />}
    <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
      <div className="brand-row"><div className="brand-mark">W</div><div className="brand-copy"><strong>workroom</strong><small>AGENCY WORKSPACE</small></div><button className="icon-button mobile-close" aria-label="Close menu" onClick={() => setSidebarOpen(false)}><X size={18}/></button></div>
      <button className="workspace-switcher" onClick={() => router.push('/workspace/organizations')}><div className="workspace-avatar">W</div><span><strong>My workspace</strong><small>Organization workspace</small></span><ChevronDown size={15}/></button>
      <div className="sidebar-scroll">{sections.map(section => <div className="nav-group" key={section.label}><div className="nav-section-label">{section.label}</div><nav className="main-nav" aria-label={section.label}>{section.items.map(({label,href,icon:Icon}) => <Link key={label} href={href} className={`nav-item ${pathname === href || (href !== '/' && pathname.startsWith(href.split('?')[0])) ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}><Icon size={17} strokeWidth={1.8}/><span>{label}</span>{label === 'My Tasks' && dataset.tasks.length > 0 && <span className="nav-count">{dataset.tasks.filter(t=>!['done','completed'].includes(t.status.toLowerCase())).length}</span>}</Link>)}</nav></div>)}</div>
      <div className="sidebar-bottom"><div className="plan-card"><div className="plan-icon"><Sparkles size={16}/></div><strong>Make work flow.</strong><p>Bring clients, projects and your team together.</p><button onClick={() => router.push('/workspace/automations')}>Explore Workroom ↗</button></div><button className="profile-row" onClick={signOut}><div className="profile-avatar">ME</div><span><strong>Workspace member</strong><small>Sign out</small></span><LogOut size={15}/></button></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><div className="topbar-left"><button className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => setSidebarOpen(true)}><Menu size={20}/></button><div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-slash">/</span><strong>{activeLabel}</strong></div></div><div className="topbar-actions"><button className="search-trigger" onClick={() => setShowSearch(v=>!v)}><Search size={16}/><span>Search anything...</span><kbd><Command size={11}/> K</kbd></button><button className="icon-button" aria-label="Toggle theme" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>{theme === 'light' ? <Moon size={18}/> : <Sun size={18}/>}</button><button className="icon-button notification-button" aria-label="Notifications" onClick={() => router.push('/workspace/notifications')}><Bell size={18}/>{dataset.notifications.length > 0 && <i/>}</button><button className="icon-button help-button" aria-label="Help" onClick={() => router.push('/workspace/ai')}><CircleHelp size={18}/></button><div className="topbar-divider"/><div className="topbar-avatar">ME</div></div></header>
      {showSearch && <div className="global-search"><Search size={17}/><input autoFocus value={search} onChange={e=>setSearch(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){const q=search.toLowerCase();const found=[...dataset.contacts,...dataset.companies,...dataset.leads,...dataset.deals,...dataset.projects,...dataset.tasks].find(x=>x.title.toLowerCase().includes(q));if(found)router.push(`/workspace/${dataset.contacts.some(x=>x.id===found.id)?'contacts':dataset.companies.some(x=>x.id===found.id)?'companies':dataset.leads.some(x=>x.id===found.id)?'leads':dataset.deals.some(x=>x.id===found.id)?'deals':dataset.projects.some(x=>x.id===found.id)?'projects':'tasks'}`);}}} placeholder="Search records in this workspace…"/><button className="icon-button" onClick={()=>setShowSearch(false)} aria-label="Close search"><X size={17}/></button></div>}
      <div className="page-content">
        <section className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-dot"/> WORKSPACE OVERVIEW</div><h1>Good morning <span className="wave">✳</span></h1><p>Here’s what’s happening across your organization today.</p></div><button className="primary-button" onClick={()=>setShowCreate(true)}><Plus size={17}/> Create new</button></section>
        {error && <div className="inline-alert" role="alert">{error} <Link href="/login">Sign in</Link></div>}
        <section className="metrics-grid" aria-label="Business metrics">{metrics.map(({label,value,note,icon:Icon,tone})=><article className="metric-card" key={label}><div className="metric-top"><span>{label}</span><span className={`metric-icon ${tone}`}><Icon size={16}/></span></div><div className="metric-value">{loading ? '—' : value.toLocaleString()}</div><div className="metric-footnote">{note}</div></article>)}</section>
        <section className="content-grid"><article className="panel pipeline-panel"><div className="panel-heading"><div><h2>Sales pipeline</h2><p>Live opportunity status from your workspace</p></div><Link className="text-link" href="/workspace/deals">View deals ↗</Link></div><div className="revenue-summary"><strong>{money(totalPipeline)}</strong><span className="muted-caption">Tracked opportunity value</span></div><div className="pipeline-bars">{pipeline.map((p,i)=><div className="pipeline-bar-row" key={p.stage}><span>{p.stage}</span><div className="pipeline-track"><i style={{width:`${Math.max(4, dataset.leads.length + dataset.deals.length ? p.count/(dataset.leads.length+dataset.deals.length)*100 : 0)}%`}}/></div><strong>{p.count}</strong></div>)}</div><div className="chart-note">{loading ? 'Loading sales data…' : `${dataset.deals.length} deals and ${dataset.leads.length} leads currently tracked.`}</div></article>
          <article className="panel ai-panel"><div className="ai-heading"><div className="ai-icon"><Sparkles size={17}/></div><div><h2>Workroom intelligence</h2><p>Workspace signals and next steps</p></div><span className="ai-live">PREVIEW</span></div><div className="ai-featured"><span className="insight-label">WORKSPACE BRIEFING</span><h3>{dataset.tasks.filter(t=>!['done','completed'].includes(t.status.toLowerCase())).length ? 'Keep delivery moving' : 'Your workspace is clear'}</h3><p>{dataset.tasks.length ? `${dataset.tasks.filter(t=>!['done','completed'].includes(t.status.toLowerCase())).length} tasks remain open. Review ownership and due dates to keep client work on track.` : 'Create tasks and projects to start seeing operational signals here.'}</p></div><div className="ai-divider"/><div className="ai-small-insight"><span className="insight-check">✓</span><p><strong>{dataset.leads.length} leads</strong><br/>Review qualification and next steps.</p></div><div className="ai-small-insight"><span className="insight-sparkle"><Sparkles size={13}/></span><p><strong>{dataset.projects.filter(p=>p.status.toLowerCase()==='at risk').length} projects at risk</strong><br/>Check delivery status and blockers.</p></div><Link href="/workspace/ai" className="ask-ai-button"><Sparkles size={15}/> Open AI assistant <span>↗</span></Link></article>
        </section>
        <section className="bottom-grid"><article className="panel"><div className="panel-heading"><div><h2>Recent activity</h2><p>Latest workspace updates</p></div><Link className="text-link" href="/workspace/activity-events">View all</Link></div><div className="activity-list">{loading ? <p className="empty-state">Loading activity…</p> : activities.length ? activities.map((item,i)=><div className="activity-item" key={item.id}><span className={`activity-mark mark-${i%3}`}><Activity size={14}/></span><div><strong>{item.title}</strong><p>{item.description || `Status: ${item.status}`}</p></div><time>{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'Recently'}</time></div>) : <p className="empty-state">No activity yet. Updates will appear here as your team works.</p>}</div></article>
          <article className="panel"><div className="panel-heading"><div><h2>Upcoming tasks</h2><p>Tasks that need attention</p></div><Link className="text-link" href="/workspace/tasks">View all</Link></div><div className="task-list">{loading ? <p className="empty-state">Loading tasks…</p> : tasks.length ? tasks.map(task=><Link className="task-item" href="/workspace/tasks" key={task.id}><span className={`task-check ${['done','completed'].includes(task.status.toLowerCase())?'checked':''}`}>{['done','completed'].includes(task.status.toLowerCase())?'✓':''}</span><span className="task-copy"><strong>{task.title}</strong><small>{task.dueAt ? `Due ${new Date(task.dueAt).toLocaleDateString()}` : task.status}</small></span><span className={`resource-status status-${task.status.toLowerCase().replaceAll(' ','-')}`}>{task.status}</span></Link>) : <p className="empty-state">No tasks yet. Create a task to plan the next action.</p>}</div></article></section>
        <footer className="page-footer">WORKROOM · YOUR BUSINESS, YOUR PEOPLE, YOUR WORK.</footer>
      </div>
    </main>
    {showCreate && <div className="modal-backdrop" onClick={()=>setShowCreate(false)}><section className="create-modal" role="dialog" aria-modal="true" aria-labelledby="create-title" onClick={e=>e.stopPropagation()}><div className="modal-heading"><div><span className="insight-label">WORKSPACE</span><h2 id="create-title">Create a new record</h2></div><button className="icon-button" onClick={()=>setShowCreate(false)} aria-label="Close"><X size={18}/></button></div><div className="create-options">{createOptions.map(({resource,label,description,icon:Icon})=><button key={resource} onClick={()=>createResource(resource)}><Icon size={18}/><span><strong>{label}</strong><small>{description}</small></span></button>)}</div></section></div>}
  </div>;
}
