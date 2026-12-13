import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import api, { errMsg } from "../services/api";

export default function Contact() {
  const { t } = useTranslation();
  const [info, setInfo] = useState({});
  const [f, setF] = useState({ full_name: "", email: "", phone: "", subject: "", message: "" });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { api.get("/contact/info").then((r) => setInfo(r.data)).catch(() => {}); }, []);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault(); setBusy(true); setMsg(null);
    try {
      const { data } = await api.post("/contact", f);
      setMsg({ ok: true, text: data.message });
      setF({ full_name: "", email: "", phone: "", subject: "", message: "" });
    } catch (err) { setMsg({ ok: false, text: errMsg(err) }); } finally { setBusy(false); }
  }

  const wa = info.whatsapp ? `https://wa.me/${String(info.whatsapp).replace(/\D/g, "")}` : null;
  return (
    <>
      <div className="page-header"><div className="container"><h1>{t("nav.contact")}</h1></div></div>
      <section className="section"><div className="container two-col">
        <div>
          <h3>{info.company_name || "ALICIA TOURISM RWANDA"}</h3>
          {info.contact_email && <p>Email: <a href={`mailto:${info.contact_email}`}>{info.contact_email}</a></p>}
          {info.contact_phone && <p>Phone: {info.contact_phone}</p>}
          {wa && <p><a className="btn btn-gold" href={wa} target="_blank" rel="noreferrer">WhatsApp</a></p>}
          {info.address && <p>Address: {info.address}</p>}
          {info.office_hours && <p>Hours: {info.office_hours}</p>}
          {!info.contact_email && !info.contact_phone && <div className="notice">Contact details have not been set yet. The administrator can add them in the Admin dashboard.</div>}
        </div>
        <form className="card" onSubmit={submit}><div className="card-body">
          {msg && <div className={"alert " + (msg.ok ? "alert-success" : "alert-error")}>{msg.text}</div>}
          <div className="form-group"><label>{t("auth.fullName")}</label><input required value={f.full_name} onChange={set("full_name")} /></div>
          <div className="form-group"><label>{t("auth.email")}</label><input type="email" required value={f.email} onChange={set("email")} /></div>
          <div className="form-group"><label>{t("auth.phone")}</label><input value={f.phone} onChange={set("phone")} /></div>
          <div className="form-group"><label>Subject</label><input required value={f.subject} onChange={set("subject")} /></div>
          <div className="form-group"><label>Message</label><textarea required value={f.message} onChange={set("message")} /></div>
          <button className="btn btn-primary" disabled={busy}>{busy ? t("common.loading") : t("common.submit")}</button>
        </div></form>
      </div></section>
    </>
  );
}
