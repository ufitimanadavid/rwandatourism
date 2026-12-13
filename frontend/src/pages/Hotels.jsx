import { Link } from "react-router-dom";
import SmartImage from "../components/SmartImage";
import { GALLERY } from "../data/images";
import PublishedMedia from "../components/PublishedMedia";

const STAYS = [
  ["akagera-game-lodge-entrance.jpg", "Akagera Game Lodge", "Lodge at Akagera National Park"],
  ["magashi-camp-bedroom.jpg", "Safari camp room", "Photo source: Magashi camp, Akagera area"],
];

export default function Hotels() {
  const pick = (f) => GALLERY.find((g) => g.src.endsWith(f));
  return (
    <>
      <div className="page-header"><div className="container"><h1>Hotels &amp; Accommodation</h1><p>Where to stay near Rwanda&apos;s parks, lakes and cities.</p></div></div>
      <section className="section"><div className="container">
        <div className="grid grid-3">
          {STAYS.map(([f, name, meta]) => { const g = pick(f); return (
            <article className="card" key={f}>
              <div className="card-media"><SmartImage src={g.src} alt={g.alt} /><span className="card-badge">Akagera area</span></div>
              <div className="card-body"><h3>{name}</h3><div className="card-meta">{meta}</div>
                <p>Prices, room types and availability are not shown until verified. Ask us and we will confirm current details.</p>
                <Link className="btn btn-primary" to="/apply">Ask about this stay</Link></div>
            </article>); })}
        </div>
        <div className="notice" style={{ marginTop: "2rem" }}>
          These are stay ideas, not live listings. Full hotel pages (rooms, ratings, map and booking requests) will appear once the administrator adds verified hotels.
        </div>
        <PublishedMedia category="hotels" title="More from our hotel partners" />
        <div className="row-actions" style={{ marginTop: "1.2rem" }}>
          <Link to="/apply" className="btn btn-gold">Apply / Book</Link>
          <Link to="/contact" className="btn btn-outline">Contact us</Link>
        </div>
      </div></section>
    </>
  );
}
