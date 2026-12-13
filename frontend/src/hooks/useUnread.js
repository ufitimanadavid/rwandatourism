import { useEffect, useState } from "react";
import api from "../services/api";

// Polls the unread-message count while a user is logged in.
export default function useUnread(user) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!user) { setN(0); return; }
    let live = true;
    const load = () => api.get("/messages/unread-count").then((r) => live && setN(r.data.unread)).catch(() => {});
    load();
    const t = setInterval(load, 15000);
    const onRead = () => load();
    window.addEventListener("atr-messages-read", onRead);
    return () => { live = false; clearInterval(t); window.removeEventListener("atr-messages-read", onRead); };
  }, [user?.id]);
  return n;
}
