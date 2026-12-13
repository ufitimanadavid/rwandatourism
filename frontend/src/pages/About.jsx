import { useTranslation } from "react-i18next";
import Gallery from "../components/Gallery";
import { galleryOf } from "../data/images";

const BLOCKS = [
  ["Our Mission", "To help visitors discover Rwanda responsibly, with trustworthy information and well-organised tourism services."],
  ["Our Vision", "A Rwanda tourism experience that welcomes the world while protecting nature and supporting local communities."],
  ["Sustainable Tourism", "We encourage responsible travel: respect wildlife and forests, reduce plastic, protect lakes and support local people."],
  ["Why Choose Rwanda?", "Mountain gorillas, volcanoes, rainforest, savannah wildlife, lakes and rich culture, all within a small and well-connected country."],
];

export default function About() {
  const { t } = useTranslation();
  return (
    <>
      <div className="page-header"><div className="container"><h1>{t("nav.about")}</h1><p>ALICIA TOURISM RWANDA</p></div></div>
      <section className="section"><div className="container">
        <div className="grid grid-3">
          {BLOCKS.map(([h, p]) => <div className="card" key={h}><div className="card-body"><h3>{h}</h3><p>{p}</p></div></div>)}
        </div>
        <div className="section-title" style={{ marginTop: "4rem" }}><h2>On the Ground</h2><p>Guides, picnics and park visits</p></div>
        <Gallery items={[...galleryOf("about"), ...galleryOf("experiences")]} />
        <p className="notice" style={{ marginTop: "2rem" }}>
          Company history, team members, awards and partnerships are not shown until the administrator adds verified information.
        </p>
      </div></section>
    </>
  );
}
