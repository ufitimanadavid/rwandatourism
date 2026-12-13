import { useEffect, useState } from "react";
import api from "../services/api";
import Gallery from "./Gallery";

// Shows what the administrator published (no code changes needed). Renders nothing when there is none.
export default function PublishedMedia({ category, title = "Latest from our team" }) {
  const [items, setItems] = useState([]);
  useEffect(() => {
    api.get("/media", { params: { category: category || undefined } }).then((r) => setItems(r.data)).catch(() => setItems([]));
  }, [category]);
  const images = items.filter((m) => m.kind === "image").map((m) => ({ src: m.url, alt: m.title + (m.description ? ". " + m.description : "") }));
  const videos = items.filter((m) => m.kind === "video");
  if (!images.length && !videos.length) return null;
  return (
    <div style={{ marginTop: "3rem" }}>
      <div className="section-title"><h2>{title}</h2></div>
      {images.length > 0 && <Gallery items={images} />}
      {videos.length > 0 && (
        <div className="video-grid">
          {videos.map((v) => (
            <figure key={v.id} className="video-tile">
              <video src={v.url} controls preload="metadata" />
              <figcaption><strong>{v.title}</strong>{v.description && <small>{v.description}</small>}</figcaption>
            </figure>
          ))}
        </div>
      )}
    </div>
  );
}
