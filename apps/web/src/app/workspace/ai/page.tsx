'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { ArrowLeft, Bot, Send, Sparkles } from 'lucide-react';
import { apiRequest } from '@/lib/api';

type Answer = { answer: string; model: string; readOnly: boolean; contextCounts: Record<string, number> };
const prompts = ['Summarize the current workload and priorities.', 'Which deals should the team follow up on?', 'What projects need attention?', 'How many open tasks are in this workspace?'];

export default function AiAssistantPage() {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  async function ask(value: string) {
    if (!value.trim()) return;
    setQuestion(value); setLoading(true); setError(''); setAnswer(null);
    try { setAnswer(await apiRequest<Answer>('/ai/assistant', { method: 'POST', body: JSON.stringify({ question: value.trim() }) })); }
    catch (e) { setError(e instanceof Error ? e.message : 'Unable to reach the AI assistant.'); }
    finally { setLoading(false); }
  }
  function submit(e: FormEvent) { e.preventDefault(); void ask(question); }
  return <main className="resource-page ai-page">
    <div className="resource-top"><Link href="/">← Back to overview</Link><span>WORKSPACE / AI ASSISTANT</span></div>
    <header><p className="auth-eyebrow">WORKROOM INTELLIGENCE</p><h1><Sparkles size={26} style={{display:'inline',verticalAlign:'-4px',marginRight:8}}/>AI Assistant</h1><p>Ask questions about authorized CRM, sales and delivery records in your current organization.</p></header>
    <section className="ai-intro"><div className="ai-intro-icon"><Bot size={22}/></div><div><strong>Read-only workspace assistant</strong><p>The assistant can summarize workspace data and recommend next steps. It cannot modify records or perform actions.</p></div></section>
    <div className="prompt-list">{prompts.map(p=><button key={p} onClick={()=>void ask(p)} disabled={loading}>{p}</button>)}</div>
    <form className="ai-question-form" onSubmit={submit}><input aria-label="Ask the Workroom assistant" value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Ask about leads, deals, projects or tasks…" maxLength={2000}/><button disabled={loading || question.trim().length<3}>{loading?'Thinking…':<><Send size={15}/> Ask</>}</button></form>
    {error && <div className="resource-error" role="alert">{error}{error.toLowerCase().includes('not configured') && <p>Configure <code>OPENAI_API_KEY</code>, <code>AI_MODEL</code> and <code>AI_BASE_URL</code> in the API environment, then restart the API.</p>}</div>}
    {loading && <div className="ai-answer"><div className="ai-pulse"/><strong>Reviewing your workspace context…</strong></div>}
    {answer && <section className="ai-answer"><div className="ai-answer-head"><strong>Workroom response</strong><span>{answer.model} · Read only</span></div><p className="ai-answer-text">{answer.answer}</p><div className="ai-context-counts">{Object.entries(answer.contextCounts).map(([key,count])=><span key={key}>{key.replaceAll('_',' ')}: <b>{count}</b></span>)}</div></section>}
    <p className="ai-disclaimer">AI output may be incomplete or inaccurate. Verify important decisions against the source records.</p>
    <Link href="/workspace/automations" className="ai-next-link"><ArrowLeft size={14}/> Explore workflow automation</Link>
  </main>;
}
