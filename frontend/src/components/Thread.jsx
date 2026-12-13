import { useEffect, useRef, useState } from "react";
import { Paperclip, Send, X } from "lucide-react";
import Avatar from "./Avatar";
import AuthMedia from "./AuthMedia";
import { fmtDate, fmtSize, OK_TYPES } from "../data/mediaCategories";

const MAX_IMG = 5 * 1048576, MAX_VID = 25 * 1048576;

// One conversation: history + composer (text, images, videos). Used by users and by admins.
export default function Thread({ messages, myId, onSend, disabled }) {
  const [text, setText] = useState("");
  const [files, setFiles] = useState([]);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef(null);
  const input = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [messages.length]);

  function pick(e) {
    setErr("");
    const chosen = [...e.target.files];
    e.target.value = "";
    const next = [...files];
    for (const f of chosen) {
      if (!OK_TYPES.includes(f.type)) { setErr(`"${f.name}": only JPG, PNG, WebP, GIF, MP4 or WebM files are allowed`); continue; }
      const max = f.type.startsWith("video") ? MAX_VID : MAX_IMG;
      if (f.size > max) { setErr(`"${f.name}" is too large (max ${fmtSize(max)})`); continue; }
      if (next.length >= 3) { setErr("You can attach up to 3 files"); break; }
      next.push(f);
    }
    setFiles(next);
  }

  async function submit(e) {
    e.preventDefault();
    if (!text.trim() && !files.length) return;
    setBusy(true); setErr("");
    const fd = new FormData();
    fd.append("body", text);
    files.forEach((f) => fd.append("attachments", f));
    try { await onSend(fd); setText(""); setFiles([]); }
    catch (x) { setErr(x?.response?.data?.message || "Message could not be sent"); }
    finally { setBusy(false); }
  }

  return (
    <div className="thread">
      <div className="thread-msgs" aria-live="polite">
        {messages.length === 0 && <p className="notice">No messages yet. Say hello!</p>}
        {messages.map((m) => {
          const mine = m.sender_id === myId;
          return (
            <div key={m.id} className={"msg" + (mine ? " mine" : "")}>
              <Avatar user={m} size={34} />
              <div className="msg-bubble">
                <div className="msg-meta"><strong>{mine ? "You" : m.sender_name}</strong>{m.sender_role === "ADMIN" && !mine && <span className="badge badge-approved">Admin</span>}<span>{fmtDate(m.created_at)}</span></div>
                {m.body && <p className="msg-text">{m.body}</p>}
                {m.attachments.map((a) => <AuthMedia key={a.id} att={a} />)}
              </div>
            </div>
          );
        })}
        <div ref={end} />
      </div>
      <form className="thread-form" onSubmit={submit}>
        {err && <div className="alert alert-error">{err}</div>}
        {files.length > 0 && (
          <div className="attach-previews">
            {files.map((f, i) => (
              <div className="attach-chip" key={i}>
                {f.type.startsWith("image") ? <img src={URL.createObjectURL(f)} alt="" /> : <span>🎬</span>}
                <small>{f.name.slice(0, 18)} · {fmtSize(f.size)}</small>
                <button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))} aria-label="Remove"><X size={14} /></button>
              </div>
            ))}
          </div>
        )}
        <div className="thread-row">
          <input ref={input} type="file" hidden multiple accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm" onChange={pick} />
          <button type="button" className="icon-btn" onClick={() => input.current.click()} aria-label="Attach image or video"><Paperclip size={18} /></button>
          <textarea rows={1} value={text} maxLength={4000} onChange={(e) => setText(e.target.value)} placeholder="Type a message…" disabled={disabled}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(e); } }} />
          <button className="btn btn-primary" disabled={busy || disabled} aria-label="Send"><Send size={16} /></button>
        </div>
      </form>
    </div>
  );
}
