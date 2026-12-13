import { useState } from "react";
import Gallery from "../components/Gallery";
import PublishedMedia from "../components/PublishedMedia";
import { GALLERY, CATEGORIES, galleryOf } from "../data/images";

export default function GalleryPage() {
  const [cat, setCat] = useState("");
  const items = cat ? galleryOf(cat) : GALLERY;
  return (
    <>
      <div className="page-header"><div className="container"><h1>Photo Gallery</h1><p>Forests, volcanoes, lakes, safari and the people who guide you.</p></div></div>
      <section className="section"><div className="container">
        <div className="chips">
          <button className={"chip" + (!cat ? " active" : "")} onClick={() => setCat("")}>All</button>
          {CATEGORIES.map(([k, l]) => <button key={k} className={"chip" + (cat === k ? " active" : "")} onClick={() => setCat(k)}>{l}</button>)}
        </div>
        <Gallery items={items} />
        <PublishedMedia title="Added by our team" />
      </div></section>
    </>
  );
}
