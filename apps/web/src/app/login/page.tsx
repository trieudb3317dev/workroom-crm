'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { apiRequest, setAccessToken } from '@/lib/api';

export default function LoginPage() {
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [error,setError] = useState('');
  const [loading,setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault(); setError(''); setLoading(true);
    try {
      const result = await apiRequest<{accessToken:string}>('/auth/login',{method:'POST',body:JSON.stringify({email,password})},false);
      setAccessToken(result.accessToken);
      window.location.href = '/';
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to sign in'); }
    finally { setLoading(false); }
  }

  return <main className="auth-page"><form className="auth-card" onSubmit={submit}>
    <div className="auth-brand"><span>W</span><strong>workroom</strong></div>
    <p className="auth-eyebrow">WELCOME BACK</p><h1>Sign in to your workspace</h1>
    <p className="auth-subtitle">Your clients, projects and team — all in one place.</p>
    <label>Email address<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@company.com"/></label>
    <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password"/></label>
    {error && <p className="auth-error">{error}</p>}
    <button disabled={loading}>{loading?'Signing in…':'Sign in'}</button>
    <p className="auth-switch">New to Workroom? <Link href="/register">Create an account</Link></p>
  </form></main>;
}
