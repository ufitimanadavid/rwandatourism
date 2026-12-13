import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import api from "../services/api";

export default function Footer() {
  const { t } = useTranslation();
  const [info, setInfo] = useState({});
  useEffect(() => { api.get("/contact/info").then((r) => setInfo(r.data)).catch(() => {}); }, []);
  return (
    <footer className="footer">
      <div className="container grid">
        <div>
          <h4>ALICIA TOURISM RWANDA</h4>
          <p style={{ color: "#b9c9be" }}>{t("footer.tagline")}</p>
        </div>
        <div>
          <h4>Explore</h4>
          <Link to="/destinations">{t("nav.destinations")}</Link>
          <Link to="/map">{t("nav.map")}</Link>
          <Link to="/gallery">Photo Gallery</Link>
          <Link to="/climate">{t("nav.climate")}</Link>
          <Link to="/apply">{t("nav.apply")}</Link>
        </div>
        <div>
          <h4>Company</h4>
          <Link to="/about">{t("nav.about")}</Link>
          <Link to="/contact">{t("nav.contact")}</Link>
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms and Conditions</Link>
        </div>
        <div>
          <h4>{t("nav.contact")}</h4>
          {info.contact_email && <a href={`mailto:${info.contact_email}`}>{info.contact_email}</a>}
          {info.contact_phone && <a href={`tel:${info.contact_phone}`}>{info.contact_phone}</a>}
          {info.address && <span>{info.address}</span>}
          {!info.contact_email && !info.contact_phone && !info.address && <span>Contact details are set by the administrator.</span>}
        </div>
      </div>
      <div className="container footer-bottom">© {new Date().getFullYear()} ALICIA TOURISM RWANDA. {t("footer.rights")}</div>
    </footer>
  );
}
