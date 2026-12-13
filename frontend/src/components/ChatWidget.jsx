import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send } from "lucide-react";
import api, { errMsg } from "../services/api";

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([{ role: "assistant", content: "Muraho! Hello! Ask me about Rwanda's parks, lakes, culture or how to apply." }]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, open]);

  async function send(e) {
    e.preventDefault();
    const content = text.trim();
    if (!content || busy) return;
    const next = [...msgs, { role: "user", content }];
    setMsgs(next); setText(""); setBusy(true);
    try {
      const { data } = await api.post("/ai/chat", { messages: next.slice(-12) });
      setMsgs([...next, { role: "assistant", content: data.reply || "..." }]);
    } catch (err) {
      setMsgs([...next, { role: "assistant", content: errMsg(err) }]);
    } finally { setBusy(false); }
  }

  return (
    <>
      {open && (
        <div className="chat-window" role="dialog" aria-label="Tourism assistant">
          <div className="chat-head">Rwanda Tourism Assistant</div>
          <div className="chat-msgs">
            {msgs.map((m, i) => <div key={i} className={"bubble " + (m.role === "user" ? "user" : "bot")}>{m.content}</div>)}
            {busy && <div className="bubble bot">…</div>}
            <div ref={end} />
          </div>
          <form className="chat-input" onSubmit={send}>
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type your question…" maxLength={500} />
            <button className="btn btn-primary" disabled={busy} aria-label="Send"><Send size={16} /></button>
          </form>
        </div>
      )}
      <button className="chat-fab" onClick={() => setOpen(!open)} aria-label="Open assistant">
        {open ? <X /> : <MessageCircle />}
      </button>
    </>
  );
}
