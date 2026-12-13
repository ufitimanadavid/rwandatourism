import { useEffect, useRef, useState } from "react";
import { Upload, Trash2, Pencil, Eye, EyeOff } from "lucide-react";
import api, { errMsg } from "../services/api";
import { MEDIA_CATEGORIES, fmtSize, OK_TYPES } from "../data/mediaCategories";

const MAX = { image: 8 * 1048576, video: 60 * 1048576 };
const label = (k) => MEDIA_CATEGORIES.find((c) => c[0] === k)?.[1] || k;
const blank = { title: "", description: "", category: "lakes", is_published: false };

export default function AdminMedia() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(blank);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [edit, setEdit] = useState(null);
  const [note, setNote] = useState(null);
  const [busy, setBusy] = useState(false);
  const [pct, setPct] = useState(0);
  const input = useRef(null);
  const flash = (ok, text) => { setNote({ ok, text }); setTimeout(() => setNote(null), 5000); };
  const load = () => api.get("/media/all").then((r) => setItems(r.data)).catch((e) => flash(false, errMsg(e)));
  useEffect(() => { load(); }, []);
  useEffect(() => () => preview?.url && URL.revokeObjectURL(preview.url), [preview]);

  function choose(e) {
    const f = e.target.files[0]; e.target.value = "";
    if (!f) return;
    if (!OK_TYPES.includes(f.type)) return flash(false, "Allowed: JPG, PNG, WebP, GIF images and MP4/WebM videos");
    const kind = f.type.startsWith("video") ? "video" : "image";
    if (f.size > MAX[kind]) return flash(false, `File too large: ${fmtSize(f.size)} (max ${fmtSize(MAX[kind])} for ${kind}s)`);
    setFile(f); setPreview({ url: URL.createObjectURL(f), kind });
    if (!form.title) setForm((p) => ({ ...p, title: f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").slice(0, 120) }));
  }

  async function upload(e) {
    e.preventDefault();
    if (!file) return flash(false, "Choose a file first");
    setBusy(true); setPct(0);
    const fd = new FormData();
    fd.append("file", file); fd.append("title", form.title); fd.append("description", form.description);
    fd.append("category", form.category); fd.append("is_published", String(form.is_published));
    try {
      await api.post("/media", fd, { onUploadProgress: (p) => setPct(Math.round((p.loaded * 100) / (p.total || file.size))) });
      setForm(blank); setFile(null); setPreview(null); load();
      flash(true, form.is_published ? "Uploaded and published" : "Uploaded (not published yet)");
    } catch (x) { flash(false, errMsg(x)); } finally { setBusy(false); }
  }

  async function saveEdit(e) {
    e.preventDefault();
    try { await api.put(`/media/${edit.id}`, { title: edit.title, description: edit.description, category: edit.category, is_published: edit.is_published }); setEdit(null); load(); flash(true, "Saved"); }
    catch (x) { flash(false, errMsg(x)); }
  }
  async function toggle(m) {
    try { await api.put(`/media/${m.id}`, { title: m.title, description: m.description, category: m.category, is_published: !m.is_published }); load(); }
    catch (x) { flash(false, errMsg(x)); }
  }
  async function del(m) {
    if (!confirm(`Delete "${m.title}" permanently?`)) return;
    try { await api.delete(`/media/${m.id}`); load(); flash(true, "Deleted"); } catch (x) { flash(false, errMsg(x)); }
  }

  return (
    <>
      {note && <div className={"alert " + (note.ok ? "alert-success" : "alert-error")}>{note.text}</div>}
      <form className="card" onSubmit={upload}><div className="card-body">
        <h3>Upload media</h3>
        <div className="two-col">
          <div>
            <input ref={input} type="file" hidden accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm" onChange={choose} />
            <button type="button" className="upload-drop" onClick={() => input.current.click()}>
              {preview ? (preview.kind === "video" ? <video src={preview.url} controls /> : <img src={preview.url} alt="Preview" />) : <span><Upload size={28} /><br />Choose an image or video</span>}
            </button>
            <small>{file ? `${file.name} · ${fmtSize(file.size)} · preview only, not uploaded yet` : "Images up to 8 MB, videos up to 60 MB (MP4, WebM)."}</small>
          </div>
          <div>
            <div className="form-group"><label>Title</label><input required minLength={2} maxLength={160} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
            <div className="form-group"><label>Description</label><textarea style={{ minHeight: 80 }} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
            <div className="form-group"><label>Category</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{MEDIA_CATEGORIES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
            <label style={{ display: "flex", gap: ".5rem", alignItems: "center", fontWeight: 400 }}>
              <input type="checkbox" style={{ width: "auto" }} checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} />Publish immediately</label>
            <button className="btn btn-primary" disabled={busy} style={{ marginTop: "1rem" }}>{busy ? `Uploading ${pct}%…` : "Upload"}</button>
          </div>
        </div>
      </div></form>

      <h3 style={{ margin: "2rem 0 1rem" }}>Media library ({items.length})</h3>
      {items.length === 0 ? <p>Nothing uploaded yet.</p> : (
        <div className="media-admin-grid">
          {items.map((m) => (
            <div className="card" key={m.id}>
              <div className="card-media">
                {m.kind === "video" ? <video src={m.url} controls preload="metadata" /> : m.kind === "image" ? <img src={m.url} alt={m.title} loading="lazy" /> : <div className="smart-fallback" style={{ display: "grid", placeItems: "center", color: "#fff" }}>PDF</div>}
                <span className={"card-badge"} style={m.is_published ? {} : { background: "#999", color: "#fff" }}>{m.is_published ? "Published" : "Unpublished"}</span>
              </div>
              <div className="card-body">
                {edit?.id === m.id ? (
                  <form onSubmit={saveEdit}>
                    <input value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} required style={{ marginBottom: ".5rem" }} />
                    <textarea style={{ minHeight: 60, marginBottom: ".5rem" }} value={edit.description || ""} onChange={(e) => setEdit({ ...edit, description: e.target.value })} />
                    <select value={edit.category} onChange={(e) => setEdit({ ...edit, category: e.target.value })} style={{ marginBottom: ".5rem" }}>{MEDIA_CATEGORIES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
                    <div className="row-actions"><button className="btn btn-primary">Save</button><button type="button" className="btn btn-outline" onClick={() => setEdit(null)}>Cancel</button></div>
                  </form>
                ) : (
                  <>
                    <h3 style={{ fontSize: "1.05rem" }}>{m.title}</h3>
                    <div className="card-meta">{label(m.category)} · {fmtSize(m.size_bytes)}</div>
                    <div className="row-actions">
                      <button className="chip" onClick={() => toggle(m)}>{m.is_published ? <><EyeOff size={13} /> Unpublish</> : <><Eye size={13} /> Publish</>}</button>
                      <button className="chip" onClick={() => setEdit(m)}><Pencil size={13} /> Edit</button>
                      <button className="chip" onClick={() => del(m)}><Trash2 size={13} /> Delete</button>
                    </div>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
