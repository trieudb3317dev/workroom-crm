'use client';

import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';
import { apiRequest, setAccessToken } from '@/lib/api';

type Organization = { id:string; name:string; slug:string; role:string; status:string };
type Member = { id:string; fullName:string; email:string; role:string; joinedAt:string };
export default function OrganizationsPage() {
  const [organizations,setOrganizations] = useState<Organization[]>([]);
  const [members,setMembers] = useState<Member[]>([]);
  const [active,setActive] = useState('');
  const [email,setEmail] = useState('');
  const [role,setRole] = useState('member');
  const [invite,setInvite] = useState('');
  const [error,setError] = useState('');
  const [loading,setLoading] = useState(true);
  const [busy,setBusy] = useState(false);
  useEffect(()=>{ void (async()=>{try{const rows=await apiRequest<Organization[]>('/auth/organizations');setOrganizations(rows);}catch(e){setError(e instanceof Error?e.message:'Unable to load organizations');}finally{setLoading(false);}})();},[]);
  async function choose(org:Organization){setBusy(true);setError('');try{const result=await apiRequest<{accessToken:string}>('/auth/switch-organization',{method:'POST',body:JSON.stringify({organizationId:org.id})});setAccessToken(result.accessToken);setActive(org.id);setMembers(await apiRequest<Member[]>(`/organizations/${org.id}/members`));}catch(e){setError(e instanceof Error?e.message:'Unable to switch organization');}finally{setBusy(false);}}
  async function sendInvite(e:FormEvent){e.preventDefault();setBusy(true);setError('');setInvite('');try{const result=await apiRequest<{invitationToken:string;email:string}>('/organizations/'+active+'/invitations',{method:'POST',body:JSON.stringify({email,role})});setInvite(`Development invitation token for ${result.email}: ${result.invitationToken}`);setEmail('');}catch(e){setError(e instanceof Error?e.message:'Unable to create invitation');}finally{setBusy(false);}}
  const selected=organizations.find(o=>o.id===active);
  return <main className="resource-page"><div className="resource-top"><Link href="/">← Back to overview</Link><span>WORKSPACE / ORGANIZATIONS</span></div><header><p className="auth-eyebrow">IDENTITY & ACCESS</p><h1>Organizations</h1><p>Switch between organizations and manage workspace membership.</p></header>
    {error&&<p className="resource-error" role="alert">{error}</p>}{loading?<p className="resource-empty">Loading organizations…</p>:<><section className="org-grid">{organizations.map(org=><button key={org.id} className={`org-card ${active===org.id?'selected':''}`} onClick={()=>void choose(org)} disabled={busy}><span className="org-avatar">{org.name.slice(0,1).toUpperCase()}</span><span><strong>{org.name}</strong><small>{org.slug} · {org.role}</small></span><b>{active===org.id?'Active':'Switch'}</b></button>)}</section>{!selected&&<p className="resource-empty">Select an organization to switch workspace and view its members.</p>}{selected&&<><section className="resource-list org-members"><div className="resource-list-head"><strong>Members · {selected.name}</strong><span>{members.length} active members</span></div>{members.map(m=><article className="resource-row" key={m.id}><div><strong>{m.fullName}</strong><p>{m.email}</p></div><span className="resource-status">{m.role}</span></article>)}</section>{['owner','admin'].includes(selected.role)&&<section className="org-invite"><h2>Invite a member</h2><form onSubmit={sendInvite}><input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@company.com"/><select value={role} onChange={e=>setRole(e.target.value)}><option value="member">Member</option><option value="manager">Manager</option><option value="admin">Admin</option><option value="guest">Guest</option></select><button disabled={busy}>Create invitation</button></form>{invite&&<p className="resource-error">{invite} — email delivery is not connected yet.</p>}</section>}</>}</>}
  </main>;
}
