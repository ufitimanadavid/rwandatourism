import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Leaf, Languages, ClipboardCheck, ShieldCheck } from "lucide-react";
import api from "../services/api";
import SmartImage from "../components/SmartImage";
import DestinationCard from "../components/DestinationCard";
import { IMAGES, galleryOf } from "../data/images";

const POPULAR = [
  { slug: "kigali-city", name: "Kigali City", tag: "Modern City Experience" },
  { slug: "lake-kivu", name: "Lake Kivu", tag: "Peace & Relaxation" },
  { slug: "volcanoes-national-park", name: "Volcanoes NP", tag: "Gorillas & Adventure" },
  { slug: "akagera-national-park", name: "Akagera NP", tag: "Wildlife Safari" },
];

const WHY = [
  [ClipboardCheck, "Simple applications", "Send a tourism request online and track its status with your reference number."],
  [Languages, "Your language", "Browse in English, Kinyarwanda, French or Swahili, with more languages planned."],
  [Leaf, "Responsible travel", "Information that encourages protecting forests, wildlife, lakes and local communities."],
  [ShieldCheck, "Clear information", "We show prices and availability only when they are verified, so you are never misled."],
];

export default function Home() {
  const [lakes, setLakes] = useState([]);
  const [parks, setParks] = useState([]);

  useEffect(() => {
    api.get("/destinations", { params: { category: "lake" } }).then((r) => setLakes(r.data.slice(0, 3))).catch(() => {});
    api.get("/destinations", { params: { category: "national-park" } }).then((r) => setParks(r.data.slice(0, 4))).catch(() => {});
  }, []);

  return (
    <>
      {/* HERO */}
      <section className="hero-home">
        <SmartImage className="hero-img" src={IMAGES.hero.src} alt={IMAGES.hero.alt} kind={IMAGES.hero.kind} eager />
        <div className="hero-shade" />
        <div className="container hero-content">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <p className="eyebrow">EXPLORE THE EXTRAORDINARY</p>
            <h1 className="hero-title">ALICIA TOURISM<br />RWANDA</h1>
            <p className="hero-sub">Nature, Adventure and Culture<br />in the Heart of Africa</p>
            <Link to="/destinations" className="btn btn-gold btn-lg">EXPLORE DESTINATIONS <ArrowRight size={18} /></Link>
          </motion.div>
        </div>
        <svg className="hero-wave" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0,64 C240,120 480,0 760,48 C1040,96 1240,110 1440,40 L1440,120 L0,120 Z" fill="#fff" />
        </svg>
      </section>

      {/* POPULAR DESTINATIONS */}
      <section className="popular">
        <div className="container">
          <div className="section-title">
            <h2>Popular Destinations</h2>
            <p>Discover Rwanda&apos;s Top Attractions</p>
          </div>
          <div className="popular-grid">
            {POPULAR.map((p) => {
              const img = IMAGES.popular[p.slug];
              return (
                <Link key={p.slug} to={`/destinations/${p.slug}`} className="pop-card">
                  <SmartImage src={img.src} alt={img.alt} kind={img.kind} />
                  <div className="pop-overlay"><h3>{p.name}</h3><span>{p.tag}</span></div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* FEATURED HOTELS */}
      <section className="section alt">
        <div className="container">
          <div className="section-title"><h2>Featured Hotels</h2><p>Places to stay across Rwanda</p></div>
          <div className="notice" style={{ maxWidth: 680, margin: "0 auto", textAlign: "center" }}>
            Hotel listings appear here once the administrator adds verified hotels, locations and details.
            <div style={{ marginTop: "1rem" }}><Link to="/hotels" className="btn btn-primary">View accommodation</Link></div>
          </div>
        </div>
      </section>

      {/* LAKES */}
      {lakes.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-title"><h2>Beautiful Lakes</h2><p>Calm waters, hills and sunsets</p></div>
            <div className="grid grid-3">{lakes.map((d) => <DestinationCard key={d.id} d={d} />)}</div>
            <p style={{ textAlign: "center", marginTop: "2rem" }}><Link to="/destinations?category=lake" className="btn btn-outline">All lakes</Link></p>
          </div>
        </section>
      )}

      {/* PARKS */}
      {parks.length > 0 && (
        <section className="section alt">
          <div className="container">
            <div className="section-title"><h2>National Parks</h2><p>Rainforest, volcanoes and savannah</p></div>
            <div className="grid grid-4">{parks.map((d) => <DestinationCard key={d.id} d={d} />)}</div>
          </div>
        </section>
      )}

      {/* EXPERIENCES */}
      <section className="section">
        <div className="container">
          <div className="section-title"><h2>Tourism Experiences</h2><p>Guided safaris, forest walks and lakeside days</p></div>
          <div className="exp-grid">
            {[...galleryOf("about").filter((g) => /picnic-1|vehicle-gate|picnic-3/.test(g.src)), ...galleryOf("akagera").filter((g) => /ridge-road|lion/.test(g.src)), ...galleryOf("nyungwe").filter((g) => /bridge-mist/.test(g.src))].slice(0, 6).map((g, i) => (
              <figure key={g.src} className={"exp-tile" + (i === 0 ? " wide" : "")}><SmartImage src={g.src} alt={g.alt} /></figure>
            ))}
          </div>
          <p style={{ textAlign: "center", marginTop: "2rem" }}><Link to="/gallery" className="btn btn-primary">Open photo gallery</Link></p>
        </div>
      </section>

      {/* WHY */}
      <section className="section">
        <div className="container">
          <div className="section-title"><h2>Why Choose ALICIA TOURISM RWANDA?</h2><p>A clearer, simpler way to plan your visit</p></div>
          <div className="grid grid-4">
            {WHY.map(([Icon, h, p]) => (
              <div key={h} className="why-card"><div className="why-icon"><Icon size={24} /></div><h3>{h}</h3><p>{p}</p></div>
            ))}
          </div>
        </div>
      </section>

      {/* CLIMATE */}
      <section className="section alt">
        <div className="container two-col" style={{ alignItems: "center" }}>
          <div>
            <h2>Climate &amp; Conservation</h2>
            <p>Rwanda&apos;s forests, lakes and mountains are the heart of its tourism. Learn how nature draws visitors and how responsible travel helps protect it.</p>
            <Link to="/climate" className="btn btn-primary">Learn more</Link>
          </div>
          <div className="media-frame"><SmartImage src={IMAGES.climate.src} alt={IMAGES.climate.alt} kind="forest" /></div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-band">
        <SmartImage className="cta-img" src={IMAGES.cta.src} alt={IMAGES.cta.alt} kind="lake" />
        <div className="cta-shade" />
        <div className="container cta-inner">
          <h2>Ready to explore Rwanda?</h2>
          <p>Send your tourism request today. It is a request, not a confirmed booking, until it is approved.</p>
          <Link to="/apply" className="btn btn-gold btn-lg">EXPLORE RWANDA <ArrowRight size={18} /></Link>
        </div>
      </section>
    </>
  );
}
