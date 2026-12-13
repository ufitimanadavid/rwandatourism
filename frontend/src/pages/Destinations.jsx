import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import api from "../services/api";
import DestinationCard from "../components/DestinationCard";
import PublishedMedia from "../components/PublishedMedia";
import { MEDIA_FOR_DEST } from "../data/mediaCategories";

export default function Destinations() {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const q = params.get("q") || "";
  const category = params.get("category") || "";
  const [cats, setCats] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { api.get("/destinations/categories").then((r) => setCats(r.data)).catch(() => {}); }, []);
  useEffect(() => {
    setLoading(true);
    api.get("/destinations", { params: { q, category } }).then((r) => setItems(r.data)).catch(() => setItems([])).finally(() => setLoading(false));
  }, [q, category]);

  const set = (k, v) => { const p = new URLSearchParams(params); v ? p.set(k, v) : p.delete(k); setParams(p); };

  return (
    <>
      <div className="page-header"><div className="container"><h1>{t("nav.destinations")}</h1><p>Parks, lakes, forests and culture across Rwanda.</p></div></div>
      <section className="section"><div className="container">
        <div className="filters"><input value={q} onChange={(e) => set("q", e.target.value)} placeholder={t("hero.search")} /></div>
        <div className="chips">
          <button className={"chip" + (!category ? " active" : "")} onClick={() => set("category", "")}>{t("common.all")}</button>
          {cats.map((c) => <button key={c.id} className={"chip" + (category === c.slug ? " active" : "")} onClick={() => set("category", c.slug)}>{c.name}</button>)}
        </div>
        {loading ? <div className="loader" /> : items.length === 0 ? <p>{t("common.none")}</p> :
          <div className="grid grid-3">{items.map((d) => <DestinationCard key={d.id} d={d} />)}</div>}
        {MEDIA_FOR_DEST[category] && <PublishedMedia category={MEDIA_FOR_DEST[category]} />}
      </div></section>
    </>
  );
}
