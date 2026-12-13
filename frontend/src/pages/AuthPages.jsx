import { useState } from "react";
import { Link, useNavigate, useLocation, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Eye, EyeOff } from "lucide-react";
import api, { errMsg } from "../services/api";
import { useAuth } from "../contexts/AuthContext";

function Password({ label, value, onChange }) {
  const [show, setShow] = useState(false);
  return (
    <div className="form-group"><label>{label}</label>
      <div style={{ position: "relative" }}>
        <input type={show ? "text" : "password"} required value={value} onChange={onChange} autoComplete="current-password" />
        <button type="button" className="icon-btn" onClick={() => setShow(!show)} aria-label="Show or hide password"
          style={{ position: "absolute", right: 4, top: 4, width: 34, height: 34 }}>{show ? <EyeOff size={16} /> : <Eye size={16} />}</button>
      </div>
    </div>
  );
}

export function Login() {
  const { t } = useTranslation();
  const { login } = useAuth(); const nav = useNavigate(); const loc = useLocation();
  const [f, setF] = useState({ email: "", password: "", remember: false });
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault(); setBusy(true); setErr("");
    try { const u = await login(f.email, f.password, f.remember); nav(loc.state?.from || (u.role === "ADMIN" ? "/admin" : "/dashboard")); }
    catch (x) { setErr(errMsg(x)); } finally { setBusy(false); }
  }
  return (
    <form className="form-card" onSubmit={submit}>
      <h2>{t("auth.loginTitle")}</h2>
      {err && <div className="alert alert-error">{err}</div>}
      <div className="form-group"><label>{t("auth.email")}</label><input type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" /></div>
      <Password label={t("auth.password")} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
      <label style={{ display: "flex", gap: ".5rem", alignItems: "center", fontWeight: 400 }}>
        <input type="checkbox" style={{ width: "auto" }} checked={f.remember} onChange={(e) => setF({ ...f, remember: e.target.checked })} />{t("auth.remember")}</label>
      <p style={{ margin: ".8rem 0" }}><Link to="/forgot-password">{t("auth.forgot")}</Link></p>
      <button className="btn btn-primary" disabled={busy} style={{ width: "100%" }}>{busy ? t("common.loading") : t("nav.login")}</button>
      <p style={{ marginTop: "1rem" }}>{t("auth.noAccount")} <Link to="/register">{t("nav.register")}</Link></p>
    </form>
  );
}

export function Register() {
  const { t } = useTranslation(); const nav = useNavigate();
  const [f, setF] = useState({ full_name: "", email: "", phone: "", country: "", password: "", confirm_password: "", accept_terms: false });
  const [err, setErr] = useState(""); const [ok, setOk] = useState(""); const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function submit(e) {
    e.preventDefault(); setErr(""); setOk("");
    if (f.password !== f.confirm_password) return setErr("Passwords do not match");
    setBusy(true);
    try { const { data } = await api.post("/auth/register", f); setOk(data.message); setTimeout(() => nav("/login"), 1500); }
    catch (x) { setErr(errMsg(x)); } finally { setBusy(false); }
  }
  return (
    <form className="form-card" onSubmit={submit}>
      <h2>{t("auth.registerTitle")}</h2>
      {err && <div className="alert alert-error">{err}</div>}
      {ok && <div className="alert alert-success">{ok}</div>}
      <div className="form-group"><label>{t("auth.fullName")}</label><input required value={f.full_name} onChange={set("full_name")} /></div>
      <div className="form-group"><label>{t("auth.email")}</label><input type="email" required value={f.email} onChange={set("email")} /></div>
      <div className="form-group"><label>{t("auth.phone")}</label><input value={f.phone} onChange={set("phone")} /></div>
      <div className="form-group"><label>{t("auth.country")}</label><input value={f.country} onChange={set("country")} /></div>
      <Password label={t("auth.password")} value={f.password} onChange={set("password")} />
      <Password label={t("auth.confirm")} value={f.confirm_password} onChange={set("confirm_password")} />
      <label style={{ display: "flex", gap: ".5rem", alignItems: "center", fontWeight: 400 }}>
        <input type="checkbox" required style={{ width: "auto" }} checked={f.accept_terms} onChange={(e) => setF({ ...f, accept_terms: e.target.checked })} />
        <span>{t("auth.terms")} (<Link to="/terms">Terms</Link>)</span></label>
      <button className="btn btn-primary" disabled={busy} style={{ width: "100%", marginTop: "1rem" }}>{busy ? t("common.loading") : t("nav.register")}</button>
      <p style={{ marginTop: "1rem" }}>{t("auth.haveAccount")} <Link to="/login">{t("nav.login")}</Link></p>
    </form>
  );
}

export function Forgot() {
  const [email, setEmail] = useState(""); const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault(); setBusy(true);
    try { const { data } = await api.post("/auth/forgot-password", { email }); setMsg(data.message); }
    catch (x) { setMsg(errMsg(x)); } finally { setBusy(false); }
  }
  return (
    <form className="form-card" onSubmit={submit}>
      <h2>Forgot password</h2>
      {msg && <div className="alert alert-success">{msg}</div>}
      <div className="form-group"><label>Email</label><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
      <button className="btn btn-primary" disabled={busy} style={{ width: "100%" }}>Send reset link</button>
    </form>
  );
}

export function Reset() {
  const { token } = useParams(); const nav = useNavigate();
  const [f, setF] = useState({ password: "", confirm_password: "" });
  const [err, setErr] = useState(""); const [ok, setOk] = useState("");
  async function submit(e) {
    e.preventDefault(); setErr("");
    try { const { data } = await api.post(`/auth/reset-password/${token}`, f); setOk(data.message); setTimeout(() => nav("/login"), 1500); }
    catch (x) { setErr(errMsg(x)); }
  }
  return (
    <form className="form-card" onSubmit={submit}>
      <h2>Reset password</h2>
      {err && <div className="alert alert-error">{err}</div>}
      {ok && <div className="alert alert-success">{ok}</div>}
      <Password label="New password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
      <Password label="Confirm password" value={f.confirm_password} onChange={(e) => setF({ ...f, confirm_password: e.target.value })} />
      <button className="btn btn-primary" style={{ width: "100%" }}>Update password</button>
    </form>
  );
}
