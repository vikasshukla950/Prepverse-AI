"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { Bot, History, MessageCircle, Plus, Send, Sparkles } from "lucide-react";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import { fetchApi } from "@/lib/api";

type Message = { sender: "user" | "coach"; text: string; provider?: string; model?: string };
type Provider = { id: string; model: string };
type Conversation = { id: string; title: string };
const labels: Record<string, string> = { openai: "OpenAI · GPT", gemini: "Google · Gemini", anthropic: "Anthropic · Claude" };
const suggestions = ["What should I study today?", "How can I improve my interview performance?", "Create a two-week preparation plan."];

function MessageText({ text }: { text: string }) {
  return <>{text.split(/(\*\*[^*]+\*\*)/g).map((part, i) => part.startsWith("**") && part.endsWith("**")
    ? <strong key={i}>{part.slice(2, -2)}</strong> : <span key={i}>{part}</span>)}</>;
}

export default function CoachPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [providers, setProviders] = useState<Provider[] | null>(null);
  const [provider, setProvider] = useState("auto");
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const bottom = useRef<HTMLDivElement>(null);
  async function refreshConversations() {
    try { setConversations(await fetchApi("/coach/conversations")); } catch { /* Sign in to load history. */ }
  }
  useEffect(() => {
    fetchApi("/coach/providers").then(r => setProviders(r.providers)).catch(() => {
      setProviders([]); setError("Could not load AI configuration. Sign in and check the backend connection.");
    });
    refreshConversations();
  }, []);
  useEffect(() => { bottom.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, [messages, busy]);

  async function openConversation(id: string) {
    if (busy) return;
    setBusy(true); setError("");
    try {
      const result = await fetchApi(`/coach/conversations/${id}`);
      setMessages(result.messages); setConversationId(id);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load conversation."); }
    finally { setBusy(false); }
  }
  function newChat() {
    if (busy) return;
    setMessages([]); setConversationId(null); setError(""); setInput("");
  }
  async function send(value = input) {
    const text = value.trim();
    if (!text || busy || !providers?.length) return;
    const previous = messages;
    setMessages([...previous, { sender: "user", text }]);
    setInput(""); setError(""); setBusy(true);
    try {
      const result = await fetchApi("/coach/query", { method: "POST", body: JSON.stringify({
        message: text, provider, conversation_id: conversationId,
      }) });
      setConversationId(result.conversation_id);
      setMessages([...previous, { sender: "user", text }, { sender: "coach", text: result.reply, provider: result.provider, model: result.model }]);
      await refreshConversations();
    } catch (e) {
      setMessages(previous); setInput(text);
      setError(e instanceof Error ? e.message : "Could not get an AI response.");
    } finally { setBusy(false); }
  }
  function submit(e: FormEvent) { e.preventDefault(); void send(); }
  return <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
    <Navbar/>
    <div className="workspace-shell"><Sidebar/>
      <main className="workspace-content coach-page flex-1 space-y-6">
        <header className="border-b border-slate-800 pb-4"><span className="section-kicker">CAREER WORKSPACE</span>
          <h1 className="text-white flex items-center gap-2"><Bot size={27} className="text-indigo-400"/> AI Career Coach</h1>
          <p className="text-slate-400 mt-2 text-sm">Get personalized guidance from your chosen AI model using your readiness profile.</p>
        </header>
        <div className="coach-layout">
          <section className="coach-chat">
            <div className="coach-toolbar">
              <div><strong>Conversation</strong><small>Choose a model for your next reply</small></div>
              <select aria-label="AI provider" value={provider} disabled={busy || !providers?.length} onChange={e => setProvider(e.target.value)}>
                <option value="auto">Auto select</option>
                {providers?.map(p => <option value={p.id} key={p.id}>{labels[p.id]} · {p.model}</option>)}
              </select>
            </div>
            <div className="coach-messages" aria-live="polite">
              {!messages.length && <div className="coach-welcome"><span className="coach-welcome-icon"><Sparkles size={24}/></span>
                <h2>How can I help your career prep?</h2><p>Ask about your readiness, interview practice, or your next study plan.</p>
                <div className="coach-suggestions">{suggestions.map(q => <button key={q} disabled={busy || !providers?.length} onClick={() => void send(q)}><MessageCircle size={15}/>{q}</button>)}</div>
              </div>}
              {messages.map((m, i) => <div key={i} className={`coach-message ${m.sender}`}>
                <div className="coach-message-label">{m.sender === "user" ? "You" : `Career Coach${m.model ? ` · ${m.model}` : ""}`}</div>
                <div className="coach-bubble"><MessageText text={m.text}/></div>
              </div>)}
              {busy && <p className="text-sm text-indigo-300">Working…</p>}
              <div ref={bottom}/>
            </div>
            <div className="coach-composer">
              {providers?.length === 0 && !error && <p className="coach-notice">No AI provider is configured. Add an API key to the backend environment and restart the backend.</p>}
              {error && <p role="alert" className="coach-notice">{error}</p>}
              <form onSubmit={submit}><input value={input} onChange={e => setInput(e.target.value)} maxLength={6000}
                placeholder="Ask your career coach…" aria-label="Ask your career coach"/>
                <button type="submit" disabled={busy || !input.trim() || !providers?.length} aria-label="Send message"><Send size={18}/></button>
              </form>
              <small>Your question, recent conversation and relevant readiness metrics are sent to the selected provider.</small>
            </div>
          </section>
          <aside className="coach-history"><div className="coach-history-heading"><History size={17}/> Recent chats</div>
            <button className="new-chat" onClick={newChat} disabled={busy}><Plus size={16}/> New conversation</button>
            {conversations.map(c => <button className={`history-item ${c.id === conversationId ? "active" : ""}`} key={c.id} onClick={() => void openConversation(c.id)} disabled={busy}>{c.title}</button>)}
            {!conversations.length && <p className="text-xs text-slate-400">Your saved conversations will appear here.</p>}
          </aside>
        </div>
      </main>
    </div>
  </div>;
}
