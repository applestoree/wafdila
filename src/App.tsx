import { useMemo, useState } from "react";
import { AlertCircle, MessageSquareText, RefreshCw, Search, Send, Wifi } from "lucide-react";
import { useInbox } from "./hooks/useInbox";
import { isSupabaseConfigured, supabase } from "./lib/supabase";
import type { Contact } from "./types/whatsapp";

export default function App() {
  const { contacts, messages, loading, error, refresh } = useInbox();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const selected = useMemo(() => contacts.find((c) => c.id === selectedId) || null, [contacts, selectedId]);
  const conversation = useMemo(() => messages.filter((m) => m.contact_id === selected?.id).slice().reverse(), [messages, selected]);
  const filtered = contacts.filter((c) => (c.profile_name || c.phone_number || c.wa_id).toLowerCase().includes(search.toLowerCase()));

  async function sendMessage() {
    if (!selected || !draft.trim() || sending) return;
    const to = (selected.phone_number || selected.wa_id).replace(/\D/g, "");
    if (!/^\d{7,15}$/.test(to)) { setNotice("Invalid WhatsApp phone number."); return; }
    setSending(true); setNotice(null);
    const { data, error: invokeError } = await supabase.functions.invoke("trx_whatsapp_send_message", { body: { to, text: draft.trim() } });
    setSending(false);
    if (invokeError) { setNotice(invokeError.message); return; }
    if (data?.error) { setNotice(String(data.error)); return; }
    setDraft(""); setNotice("Message accepted by WhatsApp."); await refresh();
  }

  return <div className="app">
    <header className="topbar">
      <a className="brand" href="/"><span className="brand-icon"><MessageSquareText size={19}/></span>Wafdila</a>
      <div className="top-actions"><span className={error ? "dot offline" : "dot"}/>{error ? "Connection issue" : "WhatsApp inbox"}<button className="refresh" onClick={() => void refresh()} aria-label="Refresh"><RefreshCw size={16}/></button></div>
    </header>
    <main className="workspace">
      <aside className="contacts">
        <div className="heading"><div><small>WORKSPACE</small><h1>Messages</h1></div><span className="dot"/></div>
        <label className="search"><Search size={16}/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search conversations"/></label>
        <div className="contact-list">
          {filtered.map((contact: Contact) => {
            const last = messages.find((m) => m.contact_id === contact.id);
            const title = contact.profile_name || contact.phone_number || contact.wa_id;
            return <button key={contact.id} className={"contact " + (selectedId === contact.id ? "active" : "")} onClick={() => { setSelectedId(contact.id); setNotice(null); }}>
              <span className="avatar">{title.slice(0, 1).toUpperCase()}</span>
              <span className="contact-info"><b>{title}</b><small>{last?.text_body || "No messages yet"}</small></span>
              <time>{last ? new Date(last.created_at).toLocaleDateString() : ""}</time>
            </button>;
          })}
          {!filtered.length && <p className="empty">No conversations found.</p>}
        </div>
        <div className="count">{contacts.length} contacts</div>
      </aside>
      <section className="chat">
        {selected ? <>
          <header className="chat-head"><span className="avatar">{(selected.profile_name || selected.wa_id).slice(0, 1).toUpperCase()}</span><div><b>{selected.profile_name || selected.phone_number || selected.wa_id}</b><small>{selected.phone_number || selected.wa_id}</small></div><span className="api-label">WhatsApp Cloud API</span></header>
          <div className="messages">
            {conversation.map((message) => <div key={message.id} className={"message-row " + (message.direction === "outbound" ? "outgoing" : "")}><div className="bubble"><p>{message.text_body || "[" + (message.message_type || "Message") + "]"}</p><small>{new Date(message.message_timestamp || message.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}{message.direction === "outbound" ? " · " + message.status : ""}</small></div></div>)}
            {!conversation.length && <p className="empty">No messages in this conversation yet.</p>}
          </div>
          <form className="composer" onSubmit={(e) => { e.preventDefault(); void sendMessage(); }}>
            <textarea rows={1} maxLength={4096} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void sendMessage(); } }} placeholder="Write a message…"/>
            <button disabled={!draft.trim() || sending} aria-label="Send message">{sending ? "…" : <Send size={17}/>}</button>
          </form><p className="hint">Enter to send · Shift + Enter for a new line</p>
        </> : <div className="welcome"><span><MessageSquareText size={30}/></span><h2>Your conversations</h2><p>Select a contact to view messages and reply.</p></div>}
      </section>
    </main>
    {loading && <div className="loading">Connecting to inbox…</div>}
    {error && <div className="toast error"><AlertCircle size={16}/>{isSupabaseConfigured ? error : "Configure Supabase environment variables to connect."}</div>}
    {notice && <div className="toast">{notice}</div>}
    <footer><span><Wifi size={13}/> Realtime sync</span><span>Powered by Supabase</span></footer>
  </div>;
}
