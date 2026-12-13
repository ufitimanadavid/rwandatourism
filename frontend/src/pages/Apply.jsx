import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import api, { errMsg } from "../services/api";
import { useAuth } from "../contexts/AuthContext";

const SERVICES = ["Hotel accommodation", "National park visits", "Lake tours", "Wildlife experiences",
  "Cultural tourism", "Guided tours", "Nature exploration", "Other tourism services"];

export default function Apply() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [params] = useSearchParams();
  const [dests, setDests] = useState([]);
  const [f, setF] = useState({ full_name: "", email: "", phone: "", nationality: "", country_of_residence: "",
    destination_id: params.get("destination") || "", service_type: SERVICES[1], visitors: 1, preferred_date: "",
    duration_days: "", accommodation: "", special_requests: "" });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);

  useEffect(() => { api.get("/destinations").then((r) => setDests(r.data)).catch(() => {}); }, []);
  useEffect(() => { if (user) setF((p) => ({ ...p, full_name: p.full_name || user.full_name, email: p.email || user.email })); }, [user]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault(); setBusy(true); setMsg(null);
    try {
      const { data } = await api.post("/applications", f);
      setDone(data);
    } catch (err) { setMsg(errMsg(err)); } finally { setBusy(false); }
  }

  if (done) return (
    <div className="container section"><div className="form-card">
      <h2>Application received</h2>
      <p>Your reference number:</p>
      <h3 style={{ color: "var(--accent)" }}>{done.reference}</h3>
      <p>{done.message} Keep this number to track your application.</p>
    </div></div>
  );

  return (
    <>
      <div className="page-header"><div className="container"><h1>{t("nav.apply")}</h1><p>Submit a tourism request. It is not a confirmed booking until approved.</p></div></div>
      <section className="section"><div className="container">
        <form className="card" onSubmit={submit}><div className="card-body">
          {msg && <div className="alert alert-error">{msg}</div>}
          <div className="grid grid-3">
            <div className="form-group"><label>{t("auth.fullName")}</label><input required value={f.full_name} onChange={set("full_name")} /></div>
            <div className="form-group"><label>{t("auth.email")}</label><input type="email" required value={f.email} onChange={set("email")} /></div>
            <div className="form-group"><label>{t("auth.phone")}</label><input value={f.phone} onChange={set("phone")} /></div>
            <div className="form-group"><label>Nationality</label><input value={f.nationality} onChange={set("nationality")} /></div>
            <div className="form-group"><label>Country of residence</label><input value={f.country_of_residence} onChange={set("country_of_residence")} /></div>
            <div className="form-group"><label>Destination</label>
              <select value={f.destination_id} onChange={set("destination_id")}><option value="">Not decided</option>
                {dests.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></div>
            <div className="form-group"><label>Service type</label>
              <select value={f.service_type} onChange={set("service_type")}>{SERVICES.map((s) => <option key={s}>{s}</option>)}</select></div>
            <div className="form-group"><label>Number of visitors</label><input type="number" min="1" max="200" value={f.visitors} onChange={set("visitors")} /></div>
            <div className="form-group"><label>Preferred date</label><input type="date" value={f.preferred_date} onChange={set("preferred_date")} /></div>
            <div className="form-group"><label>Visit duration (days)</label><input type="number" min="1" max="90" value={f.duration_days} onChange={set("duration_days")} /></div>
            <div className="form-group"><label>Accommodation preference</label><input value={f.accommodation} onChange={set("accommodation")} /></div>
          </div>
          <div className="form-group"><label>Special requests</label><textarea value={f.special_requests} onChange={set("special_requests")} /></div>
          <button className="btn btn-gold" disabled={busy}>{busy ? t("common.loading") : t("common.submit")}</button>
        </div></form>
      </div></section>
    </>
  );
}
