import React, { useEffect, useState } from 'react';
import { Send, Trash2, Bot, User } from 'lucide-react';
import { apiFetch } from '../api';
import type { TwinPayload } from '../types';

interface ChatMessage {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  context_module: string;
  is_demo_fallback: number;
  created_at: string;
}

interface ModuleAIAgentProps {
  twin: TwinPayload;
}

const QUICK_PROMPTS = [
  { label: 'Analyze my skill gaps', prompt: 'What are my top skill gaps for my target role and how should I learn them step by step?', module: 'skills' },
  { label: 'Next best action', prompt: 'Based on my current scores and missed tasks, what should I focus on today and this week?', module: 'roadmap' },
  { label: 'Review my resume readiness', prompt: 'Give me honest ATS and project feedback based on my saved profile and projects.', module: 'resume' },
  { label: 'Mock interview question', prompt: 'Ask me a technical and STAR interview question tailored to my current projects and target role.', module: 'interview' },
];

export const ModuleAIAgent: React.FC<ModuleAIAgentProps> = ({ twin }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [contextModule, setContextModule] = useState('general');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch<{ messages: ChatMessage[] }>('/api/ai/history')
      .then((res) => setMessages(res.messages))
      .catch(console.error);
  }, []);

  const sendMessage = async (text: string, mod = contextModule) => {
    const trimmed = text.trim();
    if (trimmed.length < 2) return;
    setSending(true);
    setError('');
    try {
      const res = await apiFetch<{ messages: ChatMessage[] }>('/api/ai/chat', {
        method: 'POST',
        body: JSON.stringify({ message: trimmed, contextModule: mod }),
      });
      setMessages(res.messages);
      setInput('');
    } catch (err: any) {
      setError(err.message || 'Could not reach AI Career Agent.');
    } finally {
      setSending(false);
    }
  };

  const handleClear = async () => {
    await apiFetch('/api/ai/history', { method: 'DELETE' });
    setMessages([]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold text-blue-800">Module 08 · AI Career Agent</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">Personal AI Career Mentor</h1>
          <p className="mt-1 text-sm text-slate-600">
            Grounded in your Career Digital Twin ({twin.snapshot.profile.target_role} · Readiness {twin.readiness.overallScore}/100 · {twin.skillGaps.criticalGaps.length} active gaps).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className={`text-xs font-semibold ${twin.aiConfigured ? 'text-emerald-700' : 'text-amber-700'}`}>
            {twin.aiConfigured ? 'Live Gemini AI Connected' : 'Demo Mode (Profile-Grounded Fallback)'}
          </span>
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear Chat
          </button>
        </div>
      </div>

      {/* Starter Prompts */}
      <div className="flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((qp) => (
          <button
            key={qp.label}
            type="button"
            disabled={sending}
            onClick={() => sendMessage(qp.prompt, qp.module)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-blue-800 hover:text-blue-900 cursor-pointer"
          >
            {qp.label}
          </button>
        ))}
      </div>

      {/* Conversation Window */}
      <div className="flex flex-col rounded-xl border border-slate-200 bg-white">
        <div className="max-h-[460px] min-h-[300px] space-y-4 overflow-y-auto p-5">
          {messages.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              Ask any career, coding concept, mock test mistake, project, or interview question above. Your AI Mentor uses your live profile and scores.
            </div>
          ) : (
            messages.map((m) => (
              <div key={m.id} className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-2xl rounded-xl p-4 text-sm leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-blue-800 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-800'
                  }`}
                >
                  <div className="mb-1 flex items-center gap-2 text-xs font-semibold opacity-80">
                    {m.role === 'user' ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
                    <span>
                      {m.role === 'user'
                        ? twin.snapshot.profile.full_name
                        : m.is_demo_fallback
                          ? 'CareerOS Mentor (Demo Mode)'
                          : 'CareerOS AI Mentor (Gemini)'}
                    </span>
                  </div>
                  <div className="whitespace-pre-wrap">{m.content}</div>
                </div>
              </div>
            ))
          )}
        </div>

        {error && (
          <div className="mx-5 mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
            {error}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="flex flex-col gap-3 border-t border-slate-200 p-4 sm:flex-row sm:items-center"
        >
          <select
            value={contextModule}
            onChange={(e) => setContextModule(e.target.value)}
            aria-label="Mentor topic focus"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700"
          >
            <option value="general">Topic: General Career</option>
            <option value="skills">Topic: Skill Gaps</option>
            <option value="learn">Topic: Explain Concept</option>
            <option value="projects">Topic: Project Advice</option>
            <option value="resume">Topic: Resume & ATS</option>
            <option value="interview">Topic: Interview Prep</option>
          </select>

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask your AI Career Companion (e.g., Explain Hash Maps vs Binary Search Trees)..."
            className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-800 focus:outline-none"
          />

          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-800 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-900 disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            <Send className="h-4 w-4" />
            {sending ? 'Thinking...' : 'Ask Mentor'}
          </button>
        </form>
      </div>
    </div>
  );
};
