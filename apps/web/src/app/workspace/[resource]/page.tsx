'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { apiRequest } from '@/lib/api';

const labels: Record<string,string> = {
  contacts:'Contacts', companies:'Companies', leads:'Leads', deals:'Deals', pipelines:'Pipelines',
  'sales-activities':'Sales activities', projects:'Projects', tasks:'Tasks', milestones:'Milestones',
  comments:'Comments', messages:'Messages', notifications:'Notifications', 'activity-events':'Activity timeline'
};
type RecordItem = { id:string; title:string; description?:string; status:string; createdAt?:string };

export default function WorkspaceResourcePage() {
  const params = useParams<{resource:string}>();
  const resource = params.resource;
  const title = useMemo(() => labels[resource] ?? 'Workspace resource',[resource]);
  const [items,setItems] = useState<RecordItem[]>([]);
  const [name,setName] = useState('');
  const [error,setError] = useState('');
  const [loading,setLoading] = useState(true);
  const [saving,setSaving] = useState(false);

  async function load() {
    setLoading(true); setError('');
    try { setItems(await apiRequest<RecordItem[]>(`/work/${resource}`)); }
    catch (e) { setError(e instanceof Error ? e.message : 'Unable to load records'); }
    finally { setLoading(false); }
  }

  useEffect(() => { void load(); }, [resource]);

  async function create(event:FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    setSaving(true); setError('');
    try {
      await apiRequest(`/work/${resource}`,{method:'POST',body:JSON.stringify({title:name.trim()})});
      setName('');
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to create record'); }
    finally { setSaving(false); }
  }

  return <main className="resource-page">
    <div className="resource-top"><Link href="/">← Back to overview</Link><span>WORKSPACE / {title.toUpperCase()}</span></div>
    <header><div><p className="auth-eyebrow">WORKROOM</p><h1>{title}</h1><p>Manage {title.toLowerCase()} in your active organization.</p></div></header>
    <form className="resource-create" onSubmit={create}><input value={name} onChange={e=>setName(e.target.value)} placeholder={`Add a ${title.toLowerCase().replace(/s$/,'')}…`} aria-label={`New ${title}`} /><button disabled={saving}>{saving?'Saving…':'Create record'}</button></form>
    {error && <p className="resource-error">{error}</p>}
    <section className="resource-list">
      <div className="resource-list-head"><strong>{title}</strong><span>{items.length} records</span></div>
      {loading ? <p className="resource-empty">Loading records…</p> : items.length ? items.map(item=><article className="resource-row" key={item.id}><div><strong>{item.title}</strong><p>{item.description || 'No description added'}</p></div><span className={`resource-status status-${item.status}`}>{item.status}</span></article>) : <p className="resource-empty">No records yet. Create your first one above.</p>}
    </section>
  </main>;
}
