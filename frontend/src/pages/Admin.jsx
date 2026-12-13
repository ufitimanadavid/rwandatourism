import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { errMsg } from "../services/api";
import AdminMedia from "../components/AdminMedia";

const STATUSES = ["Pending", "Under Review", "Approved", "Rejected", "Completed"];
const BADGE = { Pending: "badge-pending", "Under Review": "badge-review", Approved: "badge-approved", Rejected: "badge-rejected", Completed: "badge-completed" };
const SETTING_KEYS = [["company_name", "Company name"], ["contact_email", "Email"], ["contact_phone", "Phone"], ["whatsapp", "WhatsApp number"], ["address", "Address"], ["office_hours", "Office hours"]];

export default function Admin() {
  const [tab, setTab] = useState("apps");
  const [stats, setStats] = useState({});
  const [apps, setApps] = useState([]);
  const [filter, setFilter] = useState("");
  const [dests, setDests] = useState([]);
  const [msgs, setMsgs] = useState([]);
  const [users, setUsers] = useState([]);
  const [settings, setSettings] = useState({});
  const [cats, setCats] = useState([]);
  const [note, setNote] = useState(null);
  const empty = { name: "", slug: "", category_id: "", province: "", district: "", description: "", latitude: "", longitude: "", image_url: "" };
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);

  const loadApps = () => api.get("/applications", { params: { status: filter || undefined } }).then((r) => setApps(r.data));
  const loadDests = () => api.get("/destinations").then((r) => setDests(r.data));

  useEffect(() => {
    api.get("/admin/stats").then((r) => setStats(r.data)).catch(() => {});
    api.get("/destinations/categories").then((r) => setCats(r.data));
    api.get("/contact/info").then((r) => setSettings(r.data));
    loadDests();
  }, []);
  useEffect(() => { loadApps().catch(() => {}); }, [filter]);
  useEffect(() => {
    if (tab === "messages") api.get("/contact/messages").then((r) => setMsgs(r.data));
    if (tab === "users") api.get("/admin/users").then((r) => setUsers(r.data));
  }, [tab]);

  const flash = (ok, text) => { setNote({ ok, text }); setTimeout(() => setNote(null), 4000); };

  async function setStatus(id, status) {
    try { await api.patch(`/applications/${id}/status`, { status }); loadApps(); } catch (e) { flash(false, errMsg(e)); }
  }
  async function saveDest(e) {
    e.preventDefault();
    try {
      editId ? await api.put(`/destinations/${editId}`, form) : await api.post("/destinations", form);
      setForm(empty); setEditId(null); loadDests(); flash(true, "Destination saved");
    } catch (x) { flash(false, errMsg(x)); }
  }
  async function delDest(id) {
    if (!confirm("Delete this destination?")) return;
    try { await api.delete(`/destinations/${id}`); loadDests(); } catch (x) { flash(false, errMsg(x)); }
  }
  async function saveSettings(e) {
    e.preventDefault();
    const out = {}; SETTING_KEYS.forEach(([k]) => { out[k] = settings[k] || ""; });
    try { await api.put("/admin/settings", { settings: out }); flash(true, "Settings saved"); } catch (x) { flash(false, errMsg(x)); }
  }

  const tabs = [["apps", "Applications"], ["dests", "Destinations"], ["messages", "Messages"], ["users", "Users"], ["media", "Media"], ["settings", "Contact info"]];
  const S = ({ k, label }) => <div className="stat-card"><span>{label}</span><strong>{stats[k] ?? "-"}</strong></div>;

  return (
    <>
      <div className="page-header"><div className="container"><h1>Admin Dashboard</h1></div></div>
      <section className="section"><div className="container">
        <div className="stats">
          <S k="users" label="Users" /><S k="destinations" label="Destinations" /><S k="applications" label="Applications" />
          <S k="pending" label="Pending" /><S k="approved" label="Approved" /><S k="messages" label="Messages" />
        </div>
        {note && <div className={"alert " + (note.ok ? "alert-success" : "alert-error")}>{note.text}</div>}
        <div className="tabs">{tabs.map(([k, l]) => <button key={k} className={"chip" + (tab === k ? " active" : "")} onClick={() => setTab(k)}>{l}</button>)}<Link className="chip" to="/messages">Chat inbox</Link><Link className="chip" to="/profile">My profile</Link></div>

        {tab === "media" && <AdminMedia />}

        {tab === "apps" && <>
          <div className="filters"><select value={filter} onChange={(e) => setFilter(e.target.value)} style={{ maxWidth: 220 }}>
            <option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>
          <div className="table-wrap"><table><thead><tr><th>Ref</th><th>Name</th><th>Email</th><th>Service</th><th>Destination</th><th>Visitors</th><th>Status</th></tr></thead>
            <tbody>{apps.map((a) => <tr key={a.id}><td>{a.reference}</td><td>{a.full_name}</td><td>{a.email}</td><td>{a.service_type}</td><td>{a.destination_name || "-"}</td><td>{a.visitors}</td>
              <td><select value={a.status} onChange={(e) => setStatus(a.id, e.target.value)} className={"badge " + BADGE[a.status]} style={{ width: "auto" }}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></td></tr>)}</tbody></table></div>
        </>}

        {tab === "dests" && <>
          <form className="card" onSubmit={saveDest}><div className="card-body">
            <h3>{editId ? "Edit destination" : "Add destination"}</h3>
            <div className="grid grid-3">
              {[["name", "Name"], ["slug", "Slug (e.g. lake-kivu)"], ["province", "Province"], ["district", "District"], ["latitude", "Latitude"], ["longitude", "Longitude"], ["image_url", "Image URL"]].map(([k, l]) =>
                <div className="form-group" key={k}><label>{l}</label><input value={form[k] ?? ""} onChange={(e) => setForm({ ...form, [k]: e.target.value })} /></div>)}
              <div className="form-group"><label>Category</label><select required value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
                <option value="">Select…</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
            </div>
            <div className="form-group"><label>Description</label><textarea value={form.description ?? ""} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
            <div className="row-actions"><button className="btn btn-primary">Save</button>{editId && <button type="button" className="btn btn-outline" onClick={() => { setForm(empty); setEditId(null); }}>Cancel</button>}</div>
          </div></form>
          <div className="table-wrap" style={{ marginTop: "1.5rem" }}><table><thead><tr><th>Name</th><th>Category</th><th>District</th><th>Views</th><th></th></tr></thead>
            <tbody>{dests.map((d) => <tr key={d.id}><td>{d.name}</td><td>{d.category_name}</td><td>{d.district}</td><td>{d.views}</td>
              <td className="row-actions"><button className="chip" onClick={() => { setEditId(d.id); setForm({ ...empty, ...d, latitude: d.latitude ?? "", longitude: d.longitude ?? "" }); window.scrollTo(0, 200); }}>Edit</button>
                <button className="chip" onClick={() => delDest(d.id)}>Delete</button></td></tr>)}</tbody></table></div>
        </>}

        {tab === "messages" && <div className="table-wrap"><table><thead><tr><th>Date</th><th>Name</th><th>Email</th><th>Subject</th><th>Message</th></tr></thead>
          <tbody>{msgs.map((m) => <tr key={m.id}><td>{String(m.created_at).slice(0, 10)}</td><td>{m.full_name}</td><td>{m.email}</td><td>{m.subject}</td><td>{m.message}</td></tr>)}</tbody></table></div>}

        {tab === "users" && <div className="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Country</th><th>Role</th><th>Joined</th></tr></thead>
          <tbody>{users.map((u) => <tr key={u.id}><td>{u.full_name}</td><td>{u.email}</td><td>{u.country}</td><td>{u.role}</td><td>{String(u.created_at).slice(0, 10)}</td></tr>)}</tbody></table></div>}

        {tab === "settings" && <form className="form-card" style={{ margin: 0 }} onSubmit={saveSettings}>
          {SETTING_KEYS.map(([k, l]) => <div className="form-group" key={k}><label>{l}</label><input value={settings[k] || ""} onChange={(e) => setSettings({ ...settings, [k]: e.target.value })} /></div>)}
          <button className="btn btn-primary">Save</button></form>}
      </div></section>
    </>
  );
}
