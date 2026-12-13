import { useEffect, useState } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import SmartImage from "./SmartImage";

// Responsive photo grid with a full-screen viewer (keyboard: Esc, arrows).
export default function Gallery({ items }) {
  const [open, setOpen] = useState(null);
  useEffect(() => {
    if (open === null) return;
    const on = (e) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((i) => (i + 1) % items.length);
      if (e.key === "ArrowLeft") setOpen((i) => (i - 1 + items.length) % items.length);
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [open, items.length]);

  return (
    <>
      <div className="photo-grid">
        {items.map((g, i) => (
          <button key={g.src} className="photo-tile" onClick={() => setOpen(i)} aria-label={"Open photo: " + g.alt}>
            <SmartImage src={g.src} alt={g.alt} />
          </button>
        ))}
      </div>
      {open !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" onClick={() => setOpen(null)}>
          <button className="icon-btn lb-close" onClick={() => setOpen(null)} aria-label="Close"><X size={20} /></button>
          <button className="icon-btn lb-prev" onClick={(e) => { e.stopPropagation(); setOpen((open - 1 + items.length) % items.length); }} aria-label="Previous"><ChevronLeft size={22} /></button>
          <figure onClick={(e) => e.stopPropagation()} style={{ margin: 0, textAlign: "center" }}>
            <img src={items[open].src} alt={items[open].alt} />
            <figcaption style={{ color: "#dfe9e2", marginTop: ".7rem" }}>{items[open].alt}</figcaption>
          </figure>
          <button className="icon-btn lb-next" onClick={(e) => { e.stopPropagation(); setOpen((open + 1) % items.length); }} aria-label="Next"><ChevronRight size={22} /></button>
        </div>
      )}
    </>
  );
}
