import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import api from "../services/api";
import Thread from "../components/Thread";
import Avatar from "../components/Avatar";
import { fmtDate } from "../data/mediaCategories";

const refreshBadge = () => window.dispatchEvent(new Event("atr-messages-read"));

function UserInbox({ me }) {
  const [msgs, setMsgs] = useState([]);
  const load = useCallback(() => api.get("/messages").then((r) => { setMsgs(r.data); refreshBadge(); }).catch(() => {}), []);
  useEffect(() => { load(); const t = setInterval(load, 8000); return () => clearInterval(t); }, [load]);
  return (
    <div className="chat-shell single">
      <div className="chat-title"><strong>Messages with the administrator</strong><small>Only you and the administrators can see this conversation.</small></div>
      <Thread messages={msgs} myId={me.id} onSend={async (fd) => { await api.post("/messages", fd); await load(); }} />
    </div>
  );
}

function AdminInbox({ me }) {
  const [convs, setConvs] = useState([]);
  const [users, setUsers] = useState([]);
  const [active, setActive] = useState(null);   // {id, full_name, email, profile_image}
  const [msgs, setMsgs] = useState([]);
  const [q, setQ] = useState("");

  const loadList = useCallback(() => api.get("/messages/admin/conversations").then((r) => setConvs(r.data)).catch(() => {}), []);
  const loadThread = useCallback((id) => api.get(`/messages/admin/conversations/${id}`).then((r) => { setMsgs(r.data.messages); setActive(r.data.user); refreshBadge(); loadList(); }).catch(() => {}), [loadList]);

  useEffect(() => { loadList(); api.get("/messages/admin/users").then((r) => setUsers(r.data)).catch(() => {}); const t = setInterval(loadList, 10000); return () => clearInterval(t); }, [loadList]);
  useEffect(() => { if (!active) return; const t = setInterval(() => loadThread(active.id), 8000); return () => clearInterval(t); }, [active?.id, loadThread]);

  const open = (id) => { setMsgs([]); loadThread(id); };
  const matches = q ? users.filter((u) => (u.full_name + u.email).toLowerCase().includes(q.toLowerCase())).slice(0, 6) : [];

  return (
    <div className={"chat-shell" + (active ? " has-active" : "")}>
      <aside className="chat-list">
        <div className="chat-title"><strong>All conversations</strong></div>
        <input className="chat-find" placeholder="Start a chat: search users…" value={q} onChange={(e) => setQ(e.target.value)} />
        {matches.map((u) => (
          <button key={u.id} className="conv" onClick={() => { setQ(""); open(u.id); }}><Avatar user={u} /><span><b>{u.full_name}</b><small>{u.email}</small></span></button>
        ))}
        {convs.length === 0 && !matches.length && <p className="notice" style={{ margin: ".8rem" }}>No messages from users yet.</p>}
        {convs.map((c) => (
          <button key={c.id} className={"conv" + (active?.id === c.id ? " active" : "")} onClick={() => open(c.id)}>
            <Avatar user={c} />
            <span><b>{c.full_name}</b><small>{c.last_body ? c.last_body.slice(0, 40) : c.last_attachments ? "📎 Attachment" : ""}</small></span>
            <span className="conv-side"><small>{c.last_at ? fmtDate(c.last_at).split(",")[0] : ""}</small>{c.unread > 0 && <span className="unread-dot">{c.unread}</span>}</span>
          </button>
        ))}
      </aside>
      <section className="chat-main">
        {active ? (
          <>
            <div className="chat-title">
              <button className="chip back-btn" onClick={() => setActive(null)}>←</button>
              <Avatar user={active} /><span><strong>{active.full_name}</strong><small>{active.email}</small></span>
            </div>
            <Thread messages={msgs} myId={me.id} onSend={async (fd) => { await api.post(`/messages/admin/conversations/${active.id}`, fd); await loadThread(active.id); }} />
          </>
        ) : <p className="notice" style={{ margin: "1.5rem" }}>Select a conversation, or search for a user to start one.</p>}
      </section>
    </div>
  );
}

export default function Messages() {
  const { user } = useAuth();
  return (
    <>
      <div className="page-header"><div className="container"><h1>Messages</h1><p>{user.role === "ADMIN" ? "Reply to registered users." : "Chat directly with the ALICIA TOURISM RWANDA team."}</p></div></div>
      <section className="section"><div className="container">
        {user.role === "ADMIN" ? <AdminInbox me={user} /> : <UserInbox me={user} />}
      </div></section>
    </>
  );
}
