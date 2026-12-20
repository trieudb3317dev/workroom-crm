'use client';

import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Archive, Plus, RefreshCw, Search } from 'lucide-react';
import { apiRequest } from '@/lib/api';

const labels: Record<string,string> = {
  contacts:'Contacts', companies:'Companies', leads:'Leads', deals:'Deals', pipelines:'Pipelines',
  'sales-activities':'Sales activities', projects:'Projects', tasks:'Tasks', milestones:'Milestones',
  comments:'Comments', messages:'Messages', notifications:'Notifications', 'activity-events':'Activity timeline',
  teams:'Teams', documents:'Documents', 'support-tickets':'Customer support', automations:'Automations', integrations:'Integrations', organizations:'Organizations'
};
type RecordItem = { id:string; title:string; description?:string; status:string; createdAt?:string; dueAt?:string };
const statuses = ['open','in progress','qualified','proposal','won','blocked','done','closed'];

export default function WorkspaceResourcePage() {
  const params = useParams<{resource:string}>();
  const resource = params.resource;
  const title = useMemo(() => labels[resource] ?? 'Workspace resource',[resource]);
  const [items,setItems] = useState<RecordItem[]>([]);
  const [name,setName] = useState('');
  const [description,setDescription] = useState('');
  const [status,setStatus] = useState('open');
  const [query,setQuery] = useState('');
  const [filter,setFilter] = useState('all');
  const [error,setError] = useState('');
  const [loading,setLoading] = useState(true);
  const [saving,setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setItems(await apiRequest<RecordItem[]>(`/work/${resource}?limit=100${query.trim()?`&search=${encodeURIComponent(query.trim())}`:''}`)); }
    catch (e) { setError(e instanceof Error ? e.message : 'Unable to load records'); }
    finally { setLoading(false); }
  }, [resource, query]);
  useEffect(() => { void load(); }, [load]);

  async function create(event:FormEvent) {
    event.preventDefault(); if (!name.trim()) return;
    setSaving(true); setError('');
    try {
      await apiRequest(`/work/${resource}`,{method:'POST',body:JSON.stringify({title:name.trim(),description:description.trim() || undefined,status})});
      setName(''); setDescription(''); setStatus('open'); await load();
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to create record'); }
    finally { setSaving(false); }
  }
  async function update(item: RecordItem, nextStatus: string) {
    setError('');
    try { await apiRequest(`/work/${resource}/${item.id}`,{method:'PATCH',body:JSON.stringify({status:nextStatus})}); await load(); }
    catch(e) { setError(e instanceof Error ? e.message : 'Unable to update record'); }
  }
  async function archive(item: RecordItem) {
    if (!window.confirm(`Archive “${item.title}”?`)) return;
    setError('');
    try { await apiRequest(`/work/${resource}/${item.id}`,{method:'DELETE'}); await load(); }
    catch(e) { setError(e instanceof Error ? e.message : 'Unable to archive record'); }
  }
  const visible = items.filter(item => filter === 'all' || item.status.toLowerCase() === filter);
  return <main className="resource-page">
    <div className="resource-top"><Link href="/">← Back to overview</Link><span>WORKSPACE / {title.toUpperCase()}</span></div>
    <header><div><p className="auth-eyebrow">WORKROOM · WORKSPACE MODULE</p><h1>{title}</h1><p>Manage {title.toLowerCase()} in your active organization.</p></div></header>
    <form className="resource-create resource-create-expanded" onSubmit={create}>
      <input value={name} onChange={e=>setName(e.target.value)} placeholder={`Add a ${title.toLowerCase().replace(/s$/,'')}…`} aria-label={`New ${title}`} required />
      <input value={description} onChange={e=>setDescription(e.target.value)} placeholder="Description (optional)" aria-label="Description" />
      <select value={status} onChange={e=>setStatus(e.target.value)} aria-label="Initial status">{statuses.map(s=><option key={s} value={s}>{s}</option>)}</select>
      <button disabled={saving || !name.trim()}><Plus size={15}/>{saving?'Saving…':'Create record'}</button>
    </form>
    <div className="resource-toolbar"><label><Search size={15}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={`Search ${title.toLowerCase()}…`} aria-label={`Search ${title}`}/></label><select value={filter} onChange={e=>setFilter(e.target.value)} aria-label="Filter by status"><option value="all">All statuses</option>{statuses.map(s=><option key={s} value={s}>{s}</option>)}</select><button className="resource-refresh" onClick={()=>void load()} aria-label="Refresh"><RefreshCw size={14}/></button></div>
    {error && <p className="resource-error" role="alert">{error}</p>}
    <section className="resource-list"><div className="resource-list-head"><strong>{title}</strong><span>{visible.length} records</span></div>
      {loading ? <p className="resource-empty">Loading records…</p> : visible.length ? visible.map(item=><article className="resource-row resource-row-expanded" key={item.id}><div className="resource-record-copy"><strong>{item.title}</strong><p>{item.description || 'No description added'}</p>{item.dueAt && <small>Due {new Date(item.dueAt).toLocaleDateString()}</small>}</div><select className={`resource-status-select status-${item.status.toLowerCase().replaceAll(' ','-')}`} aria-label={`Status for ${item.title}`} value={item.status} onChange={e=>void update(item,e.target.value)}>{[item.status,...statuses.filter(s=>s!==item.status)].map(s=><option key={s} value={s}>{s}</option>)}</select><button className="archive-button" onClick={()=>void archive(item)} aria-label={`Archive ${item.title}`} title="Archive"><Archive size={15}/></button></article>) : <p className="resource-empty">{query || filter !== 'all' ? 'No matching records. Try another search or status.' : `No ${title.toLowerCase()} yet. Create your first record above.`}</p>}
    </section>
  </main>;
}
