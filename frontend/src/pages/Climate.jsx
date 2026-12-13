const TOPICS = [
  ["Rwanda's climate and landscapes", "Rwanda is a highland country with mountains, volcanoes, lakes, wetlands and forests. Altitude strongly shapes local weather."],
  ["How nature attracts visitors", "Gorilla trekking, wildlife safaris, forest walks, lakeside stays, bird watching and nature photography are central to Rwandan tourism."],
  ["Climate change and tourism", "Changing rainfall, higher temperatures, flooding and landslides can affect habitats, lakes, wetlands, roads and visitor seasons."],
  ["Sustainable tourism", "Protect forests and wildlife, reduce plastic, keep lakes clean, choose eco-friendly hotels and support local communities."],
];
export default function Climate() {
  return (
    <>
      <div className="page-header"><div className="container"><h1>Climate Change, Nature and Sustainable Tourism in Rwanda</h1></div></div>
      <section className="section"><div className="container">
        <div className="grid grid-3">
          {TOPICS.map(([h, p]) => <div className="card" key={h}><div className="card-body"><h3>{h}</h3><p>{p}</p></div></div>)}
        </div>
        <p className="notice" style={{ marginTop: "2rem" }}>
          No statistics are shown here yet. Figures will be added with their sources by the administrator (for example from the Rwanda Meteorology Agency or Rwanda Environment Management Authority), never estimated.
        </p>
      </div></section>
    </>
  );
}
