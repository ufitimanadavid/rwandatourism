import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import "../services/leafletIcon";
import api from "../services/api";

function Fit({ points }) {
  const map = useMap();
  useEffect(() => { if (points.length > 1) map.fitBounds(points, { padding: [40, 40] }); }, [points, map]);
  return null;
}

const MODES = { driving: "Driving", walking: "Walking", cycling: "Cycling" };

export default function MapPage() {
  const [params] = useSearchParams();
  const [items, setItems] = useState([]);
  const [sel, setSel] = useState(null);
  const [route, setRoute] = useState(null);
  const [mode, setMode] = useState("driving");
  const [status, setStatus] = useState("");
  const [me, setMe] = useState(null);
  const [cat, setCat] = useState("");
  const cats = [...new Set(items.map((d) => d.category_name))];
  const shown = cat ? items.filter((d) => d.category_name === cat) : items;

  useEffect(() => {
    api.get("/destinations").then((r) => {
      const list = r.data.filter((d) => d.latitude && d.longitude);
      setItems(list);
      const to = params.get("to");
      if (to) setSel(list.find((d) => d.slug === to) || null);
    });
  }, []);

  function getDirections(target) {
    const dest = target && target.slug ? target : sel;
    if (!dest) { setStatus("Select a destination first."); return; }
    if (!navigator.geolocation) { setStatus("Your browser does not support location."); return; }
    setStatus("Asking for your location…");
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const from = [pos.coords.latitude, pos.coords.longitude];
      setMe(from);
      try {
        // Public OSRM demo server: fine for testing, use your own/hosted OSRM for production.
        const profile = { driving: "driving", walking: "foot", cycling: "bike" }[mode];
        const url = `https://router.project-osrm.org/route/v1/${profile}/${from[1]},${from[0]};${dest.longitude},${dest.latitude}?overview=full&geometries=geojson`;
        const r = await fetch(url); const j = await r.json();
        if (j.code !== "Ok" || !j.routes?.length) { setStatus("No route could be found for this mode."); setRoute(null); return; }
        const rt = j.routes[0];
        setRoute({ line: rt.geometry.coordinates.map(([lng, lat]) => [lat, lng]), km: rt.distance / 1000, min: rt.duration / 60 });
        setStatus("");
      } catch { setStatus("Routing service unavailable. Try again later."); }
    }, () => setStatus("Location permission was denied. You can still use the map and open external maps."), { timeout: 15000 });
  }

  const points = route ? route.line : [];
  const ext = sel ? `https://www.openstreetmap.org/directions?to=${sel.latitude}%2C${sel.longitude}` : "#";

  return (
    <>
      <div className="page-header"><div className="container"><h1>Interactive Tourism Map</h1><p>Choose a destination, then request directions. Your location is used only with your permission.</p></div></div>
      <section className="section"><div className="container">
        <div className="filters">
          <select value={sel?.slug || ""} onChange={(e) => { setSel(items.find((d) => d.slug === e.target.value) || null); setRoute(null); }} style={{ maxWidth: 320 }}>
            <option value="">Select destination…</option>
            {items.map((d) => <option key={d.id} value={d.slug}>{d.name}</option>)}
          </select>
          <select value={cat} onChange={(e) => setCat(e.target.value)} style={{ maxWidth: 220 }} aria-label="Filter by type">
            <option value="">All types</option>
            {cats.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={mode} onChange={(e) => setMode(e.target.value)} style={{ maxWidth: 160 }}>
            {Object.entries(MODES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <button className="btn btn-primary" onClick={getDirections}>GET DIRECTIONS</button>
          {sel && <a className="btn btn-outline" href={ext} target="_blank" rel="noreferrer">Open external map</a>}
        </div>
        {status && <div className="notice" style={{ marginBottom: "1rem" }}>{status}</div>}
        {route && <div className="alert alert-success">Distance: {route.km.toFixed(1)} km · Estimated time: {Math.round(route.min)} min ({MODES[mode]}, routing estimate)</div>}
        <div className="map-box">
          <MapContainer center={[-1.94, 29.87]} zoom={8} style={{ height: "100%" }}>
            <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            {shown.map((d) => (
              <Marker key={d.id} position={[Number(d.latitude), Number(d.longitude)]} eventHandlers={{ click: () => { setSel(d); setRoute(null); } }}>
                <Popup>
                  <strong>{d.name}</strong><br />{d.category_name}{d.district ? " · " + d.district : ""}<br />
                  <Link to={`/destinations/${d.slug}`}>View details</Link> · <a href="#directions" onClick={(e) => { e.preventDefault(); setSel(d); setRoute(null); getDirections(d); }}>Directions</a>
                </Popup>
              </Marker>
            ))}
            {me && <Marker position={me}><Popup>You are here</Popup></Marker>}
            {route && <><Polyline positions={route.line} pathOptions={{ color: "#D6A84F", weight: 5 }} /><Fit points={points} /></>}
          </MapContainer>
        </div>
        <p className="notice" style={{ marginTop: "1rem" }}>Marker positions are approximate until verified by the administrator.</p>
      </div></section>
    </>
  );
}
