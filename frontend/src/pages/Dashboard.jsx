import { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";
import { Link } from "react-router-dom";
import Avatar from "../components/Avatar";
import api, { errMsg } from "../services/api";

const BADGE = { Pending: "badge-pending", "Under Review": "badge-review", Approved: "badge-approved", Rejected: "badge-rejected", Completed: "badge-completed" };

export default function Dashboard() {
  const { user, setUser } = useAuth();
  const { primary, setPrimary } = useTheme();
  const [tab, setTab] = useState("apps");
  const [apps, setApps] = useState([]);
  const [f, setF] = useState({ full_name: user.full_name, phone: user.phone || "", country: user.country || "" });
  const [msg, setMsg] = useState(null);

  useEffect(() => { api.get("/applications/mine").then((r) => setApps(r.data)).catch(() => {}); }, []);

  async function save(e) {
    e.preventDefault();
    try { await api.put("/auth/me", f); setUser({ ...user, ...f }); setMsg({ ok: true, text: "Profile updated" }); }
    catch (x) { setMsg({ ok: false, text: errMsg(x) }); }
  }

  return (
    <>
      <div className="page-header"><div className="container"><h1>Welcome, {user.full_name}</h1><p>{user.email}</p></div></div>
      <section className="section"><div className="container">
        <div className="dash-top"><Avatar user={user} size={56} /><div className="row-actions"><Link className="btn btn-outline" to="/profile">Profile settings</Link><Link className="btn btn-primary" to="/messages">Messages</Link></div></div>
        <div className="tabs">
          {[["apps", "My applications"], ["profile", "Profile"], ["prefs", "Preferences"]].map(([k, l]) =>
            <button key={k} className={"chip" + (tab === k ? " active" : "")} onClick={() => setTab(k)}>{l}</button>)}
        </div>
        {tab === "apps" && (apps.length === 0 ? <p>You have no applications yet.</p> :
          <div className="table-wrap"><table><thead><tr><th>Reference</th><th>Service</th><th>Destination</th><th>Date</th><th>Status</th></tr></thead>
            <tbody>{apps.map((a) => <tr key={a.id}><td>{a.reference}</td><td>{a.service_type}</td><td>{a.destination_name || "-"}</td>
              <td>{a.preferred_date ? String(a.preferred_date).slice(0, 10) : "-"}</td><td><span className={"badge " + BADGE[a.status]}>{a.status}</span></td></tr>)}</tbody></table></div>)}
        {tab === "profile" && (
          <form className="form-card" style={{ margin: 0 }} onSubmit={save}>
            {msg && <div className={"alert " + (msg.ok ? "alert-success" : "alert-error")}>{msg.text}</div>}
            <div className="form-group"><label>Full name</label><input value={f.full_name} onChange={(e) => setF({ ...f, full_name: e.target.value })} /></div>
            <div className="form-group"><label>Phone</label><input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></div>
            <div className="form-group"><label>Country</label><input value={f.country} onChange={(e) => setF({ ...f, country: e.target.value })} /></div>
            <button className="btn btn-primary">Save</button>
          </form>)}
        {tab === "prefs" && (
          <div className="form-card" style={{ margin: 0 }}>
            <label>Accent colour</label>
            <input type="color" value={primary || "#164B35"} onChange={(e) => setPrimary(e.target.value)} style={{ height: 48 }} />
            <p className="notice" style={{ marginTop: "1rem" }}>Light/dark theme and language are in the top bar.</p>
          </div>)}
      </div></section>
    </>
  );
}
