import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "../services/leafletIcon";
import api from "../services/api";
import SmartImage from "../components/SmartImage";
import { imageFor, GALLERY_FOR, galleryOf } from "../data/images";
import Gallery from "../components/Gallery";

export default function DestinationDetail() {
  const { slug } = useParams();
  const { t } = useTranslation();
  const [d, setD] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => { api.get(`/destinations/${slug}`).then((r) => setD(r.data)).catch(() => setError("Destination not found")); }, [slug]);
  if (error) return <div className="container section"><p>{error}</p><Link to="/destinations" className="btn btn-primary">{t("nav.destinations")}</Link></div>;
  if (!d) return <div className="loader" />;

  const has = d.latitude && d.longitude;
  const pos = has ? [Number(d.latitude), Number(d.longitude)] : null;
  return (
    <>
      <div className="page-header"><div className="container"><h1>{d.name}</h1><p>{d.category_name} · {[d.district, d.province].filter(Boolean).join(", ")}</p></div></div>
      <section className="section"><div className="container two-col">
        <div>
          <div className="media-frame" style={{ marginBottom: "1rem" }}><SmartImage src={imageFor(d).src} alt={imageFor(d).alt} kind={imageFor(d).kind} eager /></div>
          <p>{d.description}</p>
          <div className="notice">Prices, opening hours and permit rules are not listed here unless verified. Please confirm with the company or the official authority before travelling.</div>
          <div className="row-actions" style={{ marginTop: "1.2rem" }}>
            <Link className="btn btn-gold" to={`/apply?destination=${d.id}`}>Apply / Book</Link>
            {has && <Link className="btn btn-outline" to={`/map?to=${d.slug}`}>{t("common.directions")}</Link>}
          </div>
        </div>
        {has && (
          <div>
            <div className="map-box">
              <MapContainer center={pos} zoom={9} style={{ height: "100%" }}>
                <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <Marker position={pos}><Popup>{d.name}</Popup></Marker>
              </MapContainer>
            </div>
            {!d.coordinates_verified && <p className="notice" style={{ marginTop: ".8rem" }}>Map position is approximate.</p>}
          </div>
        )}
      </div></section>
      {GALLERY_FOR[d.slug] && (
        <section className="section alt"><div className="container">
          <div className="section-title"><h2>Photo Gallery</h2></div>
          <Gallery items={galleryOf(GALLERY_FOR[d.slug])} />
        </div></section>
      )}
    </>
  );
}
