'use client';

import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, BriefcaseBusiness, CalendarDays,
  CheckSquare, ChevronDown, CircleHelp, Command, FolderKanban, LayoutDashboard,
  Menu, MessageSquare, Plus, Search, Settings2, Sparkles, Users, X
} from 'lucide-react';
import { useState } from 'react';

const navigation = [
  { label: 'Overview', icon: LayoutDashboard, active: true },
  { label: 'My Tasks', icon: CheckSquare },
  { label: 'CRM', icon: Users },
  { label: 'Sales', icon: BriefcaseBusiness },
  { label: 'Projects', icon: FolderKanban },
  { label: 'Calendar', icon: CalendarDays },
  { label: 'Messages', icon: MessageSquare }
];

const activities = [
  { title: 'Website redesign proposal', detail: 'Acme Digital · Proposal sent', time: '12 min ago', tone: 'blue' },
  { title: 'Mobile app milestone', detail: 'Nova Studio · Milestone completed', time: '1 hour ago', tone: 'green' },
  { title: 'New qualified lead', detail: 'Bright Labs · Assigned to you', time: '3 hours ago', tone: 'violet' }
];

function MetricCard({ title, value, change, positive }: { title: string; value: string; change: string; positive: boolean }) {
  return (
    <article className="metric-card">
      <div className="metric-top"><span>{title}</span><span className="metric-dot" /></div>
      <div className="metric-value">{value}</div>
      <div className={`metric-change ${positive ? 'positive' : 'negative'}`}>
        {positive ? <ArrowUpRight size={15} /> : <ArrowDownRight size={15} />}
        <strong>{change}</strong><span>vs. last month</span>
      </div>
    </article>
  );
}

export function WorkroomShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeNav, setActiveNav] = useState('Overview');

  return (
    <div className="app-shell">
      {sidebarOpen && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} />}
      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-row">
          <div className="brand-mark"><span>W</span></div>
          <div className="brand-copy"><strong>workroom</strong><small>AGENCY WORKSPACE</small></div>
          <button className="icon-button mobile-close" aria-label="Close menu" onClick={() => setSidebarOpen(false)}><X size={18} /></button>
        </div>

        <button className="workspace-switcher">
          <div className="workspace-avatar">N</div>
          <span><strong>Northstar Agency</strong><small>Free workspace</small></span>
          <ChevronDown size={15} />
        </button>

        <div className="nav-section-label">WORKSPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          {navigation.map(({ label, icon: Icon }) => (
            <button key={label} className={`nav-item ${activeNav === label ? 'active' : ''}`} onClick={() => { setActiveNav(label); setSidebarOpen(false); }}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
              {label === 'My Tasks' && <span className="nav-count">4</span>}
            </button>
          ))}
        </nav>

        <div className="nav-section-label section-spaced">MANAGE</div>
        <nav className="main-nav" aria-label="Management navigation">
          <button className="nav-item" onClick={() => setActiveNav('Analytics')}><Activity size={18} /><span>Analytics</span></button>
          <button className="nav-item" onClick={() => setActiveNav('Settings')}><Settings2 size={18} /><span>Settings</span></button>
        </nav>

        <div className="sidebar-bottom">
          <div className="plan-card">
            <div className="plan-icon"><Sparkles size={16} /></div>
            <strong>Make work flow.</strong>
            <p>Bring your clients, projects and team together.</p>
            <button onClick={() => setActiveNav('Explore plans')}>Explore Workroom <span>↗</span></button>
          </div>
          <button className="profile-row">
            <div className="profile-avatar">AM</div>
            <span><strong>Alex Morgan</strong><small>Agency Owner</small></span>
            <ChevronDown size={15} />
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => setSidebarOpen(true)}><Menu size={20} /></button>
            <div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-slash">/</span><strong>{activeNav}</strong></div>
          </div>
          <div className="topbar-actions">
            <button className="search-trigger"><Search size={16} /><span>Search anything...</span><kbd><Command size={11} /> K</kbd></button>
            <button className="icon-button notification-button" aria-label="Notifications"><Bell size={18} /><i /></button>
            <button className="icon-button help-button" aria-label="Help"><CircleHelp size={18} /></button>
            <div className="topbar-divider" />
            <div className="topbar-avatar">AM</div>
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div>
              <div className="eyebrow"><span className="eyebrow-dot" /> MONDAY, DECEMBER 14, 2026</div>
              <h1>Good morning, Alex <span className="wave">✳</span></h1>
              <p>Here&apos;s what&apos;s happening across your agency today.</p>
            </div>
            <button className="primary-button"><Plus size={17} /> Create new</button>
          </section>

          <section className="metrics-grid" aria-label="Business metrics">
            <MetricCard title="Active clients" value="48" change="+12.8%" positive />
            <MetricCard title="Open opportunities" value="23" change="+8.2%" positive />
            <MetricCard title="Active projects" value="12" change="+2.4%" positive />
            <MetricCard title="Overdue tasks" value="08" change="-3.1%" positive />
          </section>

          <section className="content-grid">
            <article className="panel pipeline-panel">
              <div className="panel-heading">
                <div><h2>Revenue pipeline</h2><p>Track your sales performance</p></div>
                <button className="select-button">This month <ChevronDown size={14} /></button>
              </div>
              <div className="revenue-summary"><strong>$284,500</strong><span className="trend-pill"><ArrowUpRight size={14} /> 18.6%</span></div>
              <span className="muted-caption">Weighted pipeline value</span>
              <div className="chart-wrap">
                <div className="chart-y-labels"><span>$300k</span><span>$200k</span><span>$100k</span><span>$0</span></div>
                <div className="chart-main">
                  <div className="chart-grid-lines"><i /><i /><i /><i /></div>
                  <svg className="revenue-chart" viewBox="0 0 620 180" preserveAspectRatio="none" role="img" aria-label="Illustrative upward revenue trend">
                    <defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#5478ed" stopOpacity=".2" /><stop offset="100%" stopColor="#5478ed" stopOpacity="0" /></linearGradient></defs>
                    <path d="M0 145 C40 130 50 138 85 112 S145 125 180 98 S235 110 270 76 S325 92 360 65 S415 82 450 52 S515 64 550 28 S590 38 620 12 L620 180 L0 180 Z" fill="url(#chartFill)" />
                    <path d="M0 145 C40 130 50 138 85 112 S145 125 180 98 S235 110 270 76 S325 92 360 65 S415 82 450 52 S515 64 550 28 S590 38 620 12" fill="none" stroke="#5478ed" strokeWidth="3" vectorEffect="non-scaling-stroke" />
                  </svg>
                  <div className="chart-x-labels"><span>Dec 01</span><span>Dec 05</span><span>Dec 10</span><span>Dec 15</span><span>Dec 20</span><span>Dec 25</span><span>Dec 30</span></div>
                </div>
              </div>
              <div className="pipeline-legend"><span><i className="legend-blue" /> Qualified</span><span><i className="legend-purple" /> Proposal</span><span><i className="legend-gray" /> Negotiation</span></div>
            </article>

            <article className="panel ai-panel">
              <div className="ai-heading"><div className="ai-icon"><Sparkles size={17} /></div><div><h2>Workroom intelligence</h2><p>Your AI business briefing</p></div><span className="ai-live">AI</span></div>
              <div className="ai-featured">
                <span className="insight-label">OPPORTUNITY SPOTTED</span>
                <h3>3 deals need your attention</h3>
                <p>Three opportunities have had no activity in the last 7 days. A timely follow-up could help keep them moving.</p>
                <button onClick={() => setActiveNav('Sales')}>Review opportunities <span>→</span></button>
              </div>
              <div className="ai-divider" />
              <div className="ai-small-insight"><span className="insight-check">✓</span><p><strong>Project health looks good</strong><br />9 of 12 active projects are on track.</p></div>
              <div className="ai-small-insight"><span className="insight-sparkle"><Sparkles size={14} /></span><p><strong>Suggested next step</strong><br />Review the Acme Digital proposal before Friday.</p></div>
              <button className="ask-ai-button"><Sparkles size={15} /> Ask Workroom AI <span>↗</span></button>
            </article>
          </section>

          <section className="bottom-grid">
            <article className="panel activity-panel">
              <div className="panel-heading"><div><h2>Recent activity</h2><p>Latest updates across your workspace</p></div><button className="text-button">View all <span>→</span></button></div>
              <div className="activity-list">
                {activities.map((activity) => <div className="activity-item" key={activity.title}><span className={`activity-marker ${activity.tone}`} /><div className="activity-copy"><strong>{activity.title}</strong><span>{activity.detail}</span></div><time>{activity.time}</time></div>)}
              </div>
            </article>
            <article className="panel tasks-panel">
              <div className="panel-heading"><div><h2>Today&apos;s priorities</h2><p>Your focus for today</p></div><button className="more-button">•••</button></div>
              <div className="priority-list">
                <label className="priority-item"><input type="checkbox" /><span className="priority-check" /><span className="priority-copy"><strong>Review project proposal</strong><small>Acme Digital · Due 11:00 AM</small></span><i className="priority-high">High</i></label>
                <label className="priority-item"><input type="checkbox" /><span className="priority-check" /><span className="priority-copy"><strong>Prepare sprint planning</strong><small>Nova Studio · Due 2:00 PM</small></span><i className="priority-medium">Medium</i></label>
                <label className="priority-item"><input type="checkbox" /><span className="priority-check" /><span className="priority-copy"><strong>Follow up with Bright Labs</strong><small>Sales · Due 4:30 PM</small></span><i className="priority-high">High</i></label>
              </div>
              <button className="all-tasks-button" onClick={() => setActiveNav('My Tasks')}>Go to my tasks <span>→</span></button>
            </article>
          </section>
          <footer className="page-footer"><span>© 2026 Workroom</span><span>Built for better work <span className="footer-heart">✳</span></span></footer>
        </div>
      </main>
    </div>
  );
}
