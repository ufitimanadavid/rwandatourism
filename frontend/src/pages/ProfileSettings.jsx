import { useEffect, useRef, useState } from "react";
import { Camera, Trash2 } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import api, { errMsg } from "../services/api";
import Avatar from "../components/Avatar";
import { fmtSize } from "../data/mediaCategories";

const OK = ["image/jpeg", "image/png", "image/webp"];

export default function ProfileSettings() {
  const { user, setUser } = useAuth();
  const [f, setF] = useState({ full_name: user.full_name || "", phone: user.phone || "", country: user.country || "" });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [note, setNote] = useState(null);
  const [busy, setBusy] = useState(false);
  const input = useRef(null);
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);
  const flash = (ok, text) => setNote({ ok, text });

  function choose(e) {
    const p = e.target.files[0]; e.target.value = "";
    if (!p) return;
    if (!OK.includes(p.type)) return flash(false, "Please choose a JPG, PNG or WebP picture");
    if (p.size > 2 * 1048576) return flash(false, `Picture is too large (${fmtSize(p.size)}). Maximum is 2 MB`);
    setNote(null); setFile(p); setPreview(URL.createObjectURL(p));
  }
  async function uploadAvatar() {
    setBusy(true);
    try {
      const fd = new FormData(); fd.append("avatar", file);
      const { data } = await api.post("/profile/avatar", fd);
      setUser({ ...user, ...data }); setFile(null); setPreview(null); flash(true, "Profile picture updated");
    } catch (x) { flash(false, errMsg(x)); } finally { setBusy(false); }
  }
  async function removeAvatar() {
    if (!confirm("Remove your profile picture?")) return;
    try { const { data } = await api.delete("/profile/avatar"); setUser({ ...user, ...data }); setFile(null); setPreview(null); flash(true, "Profile picture removed"); }
    catch (x) { flash(false, errMsg(x)); }
  }
  async function save(e) {
    e.preventDefault();
    try { const { data } = await api.put("/profile", f); setUser({ ...user, ...data }); flash(true, "Profile saved"); }
    catch (x) { flash(false, errMsg(x)); }
  }

  return (
    <>
      <div className="page-header"><div className="container"><h1>Profile Settings</h1><p>{user.role === "ADMIN" ? "Administrator account" : "Your account"}</p></div></div>
      <section className="section"><div className="container two-col">
        <div className="card"><div className="card-body" style={{ textAlign: "center" }}>
          <div className="avatar-big">{preview ? <img className="avatar" style={{ width: 140, height: 140 }} src={preview} alt="Selected preview" /> : <Avatar user={user} size={140} />}</div>
          <h3 style={{ marginTop: "1rem" }}>{user.full_name}</h3>
          <p>{user.email}</p>
          <input ref={input} type="file" hidden accept="image/jpeg,image/png,image/webp" onChange={choose} />
          <div className="row-actions" style={{ justifyContent: "center" }}>
            <button className="btn btn-outline" onClick={() => input.current.click()}><Camera size={16} /> {user.profile_image ? "Change picture" : "Upload picture"}</button>
            {user.profile_image && !file && <button className="btn btn-outline" onClick={removeAvatar}><Trash2 size={16} /> Remove</button>}
          </div>
          {file && (
            <div style={{ marginTop: "1rem" }}>
              <p className="notice">Preview only. Not saved yet ({file.name}, {fmtSize(file.size)}).</p>
              <div className="row-actions" style={{ justifyContent: "center", marginTop: ".8rem" }}>
                <button className="btn btn-primary" onClick={uploadAvatar} disabled={busy}>{busy ? "Uploading…" : "Save picture"}</button>
                <button className="btn btn-outline" onClick={() => { setFile(null); setPreview(null); }}>Cancel</button>
              </div>
            </div>
          )}
          <p style={{ fontSize: ".82rem", marginTop: "1rem" }}>JPG, PNG or WebP, up to 2 MB.</p>
        </div></div>

        <form className="card" onSubmit={save}><div className="card-body">
          {note && <div className={"alert " + (note.ok ? "alert-success" : "alert-error")}>{note.text}</div>}
          <div className="form-group"><label>Full name</label><input required value={f.full_name} onChange={(e) => setF({ ...f, full_name: e.target.value })} /></div>
          <div className="form-group"><label>Email</label><input value={user.email} disabled /><small>Email cannot be changed here.</small></div>
          <div className="form-group"><label>Phone</label><input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></div>
          <div className="form-group"><label>Country</label><input value={f.country} onChange={(e) => setF({ ...f, country: e.target.value })} /></div>
          <button className="btn btn-primary">Save changes</button>
        </div></form>
      </div></section>
    </>
  );
}
