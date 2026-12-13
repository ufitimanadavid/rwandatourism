import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { MapPin } from "lucide-react";
import SmartImage from "./SmartImage";
import { imageFor } from "../data/images";

export default function DestinationCard({ d }) {
  const { t } = useTranslation();
  const img = imageFor(d);
  return (
    <article className="card">
      <div className="card-media">
        <SmartImage src={img.src} alt={img.alt} kind={img.kind} />
        <span className="card-badge">{d.category_name}</span>
      </div>
      <div className="card-body">
        <h3>{d.name}</h3>
        <div className="card-meta"><MapPin size={14} /> {[d.district, d.province].filter(Boolean).join(", ") || "Rwanda"}</div>
        <p>{(d.description || "").slice(0, 110)}{(d.description || "").length > 110 ? "…" : ""}</p>
        <Link className="btn btn-primary" to={`/destinations/${d.slug}`}>{t("common.view")}</Link>
      </div>
    </article>
  );
}
