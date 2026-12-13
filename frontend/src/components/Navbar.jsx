import { useEffect, useState } from "react";
import { NavLink, Link, useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Sun, Moon, Menu, X, Search } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";
import { useAuth } from "../contexts/AuthContext";
import { LANGUAGES } from "../i18n";
import Avatar from "./Avatar";
import useUnread from "../hooks/useUnread";
import { MessageSquare } from "lucide-react";

export default function Navbar() {
  const { t, i18n } = useTranslation();
  const { theme, toggle } = useTheme();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [q, setQ] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const nav = useNavigate();
  const unread = useUnread(user);
  const { pathname } = useLocation();
  const overlay = pathname === "/" && !scrolled && !open;
  const close = () => setOpen(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const links = [
    ["/", "Home", true], ["/hotels", "Hotels"], ["/destinations?category=lake", "Lakes"],
    ["/destinations?category=national-park", "Parks"], ["/destinations?category=mountain", "Attractions"],
    ["/about", "About Us"], ["/contact", "Contact"],
  ];

  const search = (e) => { e.preventDefault(); nav(`/destinations?q=${encodeURIComponent(q)}`); setSearching(false); setQ(""); close(); };

  return (
    <header className={"navbar" + (overlay ? " navbar--overlay" : "")}>
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={close}>
          <span className="brand-mark" aria-hidden="true">A</span>
          <span className="brand-text">ALICIA TOURISM<small>RWANDA</small></span>
        </Link>
        <ul className={"nav-links" + (open ? " open" : "")}>
          {links.map(([to, label, end]) => (
            <li key={to}><NavLink to={to} end={end} className={({ isActive }) => (end && isActive ? "pill active" : "pill")} onClick={close}>{label}</NavLink></li>
          ))}
        </ul>
        <div className="nav-actions">
          {searching ? (
            <form onSubmit={search} className="nav-search">
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("hero.search")} aria-label={t("common.search")} onBlur={() => !q && setSearching(false)} />
            </form>
          ) : (
            <button className="icon-btn ghost" onClick={() => setSearching(true)} aria-label={t("common.search")}><Search size={18} /></button>
          )}
          <select className="lang-select ghost" aria-label={t("common.language")} value={i18n.language} onChange={(e) => i18n.changeLanguage(e.target.value)}>
            {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.flag} {l.code.toUpperCase()}{l.verified ? "" : " (draft)"}</option>)}
          </select>
          <button className="icon-btn ghost" onClick={toggle} aria-label={t("common.theme")}>{theme === "light" ? <Moon size={18} /> : <Sun size={18} />}</button>
          {user && (
            <>
              <Link to="/messages" className="icon-btn ghost nav-msg" aria-label="Messages"><MessageSquare size={18} />{unread > 0 && <span className="unread-dot nav-badge">{unread > 9 ? "9+" : unread}</span>}</Link>
              <Link to="/profile" aria-label="Profile settings" className="nav-avatar"><Avatar user={user} size={34} /></Link>
            </>
          )}
          {user ? (
            <>
              <Link className="btn btn-login" to={user.role === "ADMIN" ? "/admin" : "/dashboard"}>{user.role === "ADMIN" ? t("nav.admin") : t("nav.dashboard")}</Link>
              <button className="btn btn-login" onClick={() => { logout(); nav("/"); }}>{t("nav.logout")}</button>
            </>
          ) : (
            <Link className="btn btn-login" to="/login">{t("nav.login")}</Link>
          )}
          <button className="icon-btn ghost menu-btn" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X size={18} /> : <Menu size={18} />}</button>
        </div>
      </div>
    </header>
  );
}
