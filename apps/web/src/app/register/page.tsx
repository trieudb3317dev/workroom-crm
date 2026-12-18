'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { apiRequest, setAccessToken } from '@/lib/api';

export default function RegisterPage() {
  const [form,setForm] = useState({fullName:'',email:'',password:'',organizationName:''});
  const [error,setError] = useState('');
  const [loading,setLoading] = useState(false);
  const change = (key:string,value:string) => setForm(current=>({...current,[key]:value}));

  async function submit(event: FormEvent) {
    event.preventDefault(); setError(''); setLoading(true);
    try {
      const result = await apiRequest<{accessToken:string}>('/auth/register',{method:'POST',body:JSON.stringify(form)},false);
      setAccessToken(result.accessToken);
      window.location.href = '/';
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to create account'); }
    finally { setLoading(false); }
  }

  return <main className="auth-page"><form className="auth-card" onSubmit={submit}>
    <div className="auth-brand"><span>W</span><strong>workroom</strong></div>
    <p className="auth-eyebrow">GET STARTED</p><h1>Create your workspace</h1>
    <p className="auth-subtitle">Start bringing your agency operations together.</p>
    <label>Your name<input required value={form.fullName} onChange={e=>change('fullName',e.target.value)} placeholder="Alex Morgan"/></label>
    <label>Work email<input type="email" required value={form.email} onChange={e=>change('email',e.target.value)} placeholder="you@company.com"/></label>
    <label>Workspace name<input required value={form.organizationName} onChange={e=>change('organizationName',e.target.value)} placeholder="Northstar Agency"/></label>
    <label>Password<input type="password" minLength={10} required value={form.password} onChange={e=>change('password',e.target.value)} placeholder="At least 10 characters"/></label>
    {error && <p className="auth-error">{error}</p>}
    <button disabled={loading}>{loading?'Creating workspace…':'Create account'}</button>
    <p className="auth-switch">Already have an account? <Link href="/login">Sign in</Link></p>
  </form></main>;
}
