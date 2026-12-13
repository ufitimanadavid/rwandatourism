import { useEffect, useState } from "react";
import api from "../services/api";

// Private message attachments need the login token, so they are fetched as a blob.
export default function AuthMedia({ att }) {
  const [url, setUrl] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let u;
    api.get(`/messages/attachment/${att.id}`, { responseType: "blob" })
      .then((r) => { u = URL.createObjectURL(r.data); setUrl(u); })
      .catch(() => setFailed(true));
    return () => { if (u) URL.revokeObjectURL(u); };
  }, [att.id]);
  if (failed) return <span className="notice">Attachment unavailable</span>;
  if (!url) return <span className="att-loading">Loading…</span>;
  return att.kind === "video"
    ? <video className="att-media" src={url} controls preload="metadata" />
    : <a href={url} target="_blank" rel="noreferrer"><img className="att-media" src={url} alt={att.original_name} /></a>;
}
